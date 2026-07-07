import type { AIMessage, AIResponse, Config } from '@/types';
import config from '../../config.json';
import { logMessage } from './logger';

const TOOLS = [
  {
    type: 'function',
    function: {
      name: 'definePuzzleMaterial',
      description: '定义一个新的拼图素材。网格值为0(空),1(满格),2(左对角线上部),3(左对角线下部),4(右对角线上部),5(右对角线下部)',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string', description: '素材名称' },
          rows: { type: 'integer', description: '行数' },
          cols: { type: 'integer', description: '列数' },
          grid: { type: 'array', description: '二维数组表示的网格', items: { type: 'array', items: { type: 'integer' } } }
        },
        required: ['name', 'rows', 'cols', 'grid']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'combineMaterials',
      description: '组合拼图素材生成关卡。指定素材ID和放置位置',
      parameters: {
        type: 'object',
        properties: {
          levelName: { type: 'string', description: '关卡名称' },
          materials: { type: 'array', description: '素材ID列表', items: { type: 'string' } },
          positions: { type: 'array', description: '每个素材的放置位置[[row,col],...]', items: { type: 'array', items: { type: 'integer' } } },
          targetGridRows: { type: 'integer', description: '目标网格行数' },
          targetGridCols: { type: 'integer', description: '目标网格列数' }
        },
        required: ['levelName', 'materials', 'positions', 'targetGridRows', 'targetGridCols']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'rotateMaterial',
      description: '旋转拼图素材',
      parameters: {
        type: 'object',
        properties: {
          materialId: { type: 'string', description: '素材ID' },
          degrees: { type: 'integer', description: '旋转角度(90/180/270)' }
        },
        required: ['materialId', 'degrees']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'saveLevel',
      description: '保存当前关卡',
      parameters: {
        type: 'object',
        properties: {
          levelName: { type: 'string', description: '关卡名称' }
        },
        required: ['levelName']
      }
    }
  }
];

const SYSTEM_PROMPT = `你是一个拼图游戏关卡设计师。你可以使用以下工具来设计拼图关卡：

工具列表：
${TOOLS.map(t => `- ${t.function.name}: ${t.function.description}`).join('\n')}

请按照以下格式调用工具：
<tool_call>
{
  "name": "工具名称",
  "arguments": { ... }
}
</tool_call>

当用户要求你生成关卡时，请使用工具来完成。完成后用自然语言总结给用户。`;

export class AIAgent {
  private messages: AIMessage[] = [];
  private config: Config = config;

  constructor() {
    this.messages.push({ role: 'system', content: SYSTEM_PROMPT });
  }

  async sendMessage(content: string): Promise<AIResponse> {
    this.messages.push({ role: 'user', content });
    const model = this.config.models.find(m => m.id === this.config.default_model) || this.config.models[0];
    
    try {
      const useProxy = import.meta.env.DEV;
      const apiUrl = useProxy ? this.getProxyUrl(model.api_url) : model.api_url;

      const requestData = {
        model: model.model,
        messages: this.messages,
        tools: TOOLS,
        tool_choice: 'auto',
        stream: false
      };

      logMessage('send', `发送消息到 ${model.id}`, { content, request: requestData });

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${model.api_key}`
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('AI API error:', response.status, errorData);
        logMessage('error', `API请求失败: ${response.status}`, errorData);
        throw new Error(`API request failed: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      console.debug('AI response data:', JSON.stringify(data, null, 2));

      logMessage('receive', `收到AI回复`, { response: data });

      const assistantMessage = this.parseResponseMessage(data, model.id);
      
      if (!assistantMessage) {
        throw new Error('Invalid response from AI: No message found');
      }

      if (assistantMessage.toolCalls && assistantMessage.toolCalls.length > 0) {
        logMessage('tool_call', `AI调用工具: ${assistantMessage.toolCalls.map(tc => tc.name).join(', ')}`, assistantMessage.toolCalls);
      }

      this.messages.push({
        role: 'assistant',
        content: assistantMessage.content || '',
        toolCalls: assistantMessage.toolCalls
      });

      return {
        content: assistantMessage.content || '',
        toolCalls: assistantMessage.toolCalls
      };
    } catch (error) {
      console.error('AI request failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logMessage('error', `AI请求失败: ${errorMessage}`, error);
      return {
        content: `AI服务暂时不可用: ${errorMessage}`,
        toolCalls: undefined
      };
    }
  }

  private parseResponseMessage(data: unknown, modelId: string): { content: string; toolCalls?: { name: string; arguments: Record<string, unknown> }[] } | null {
    const d = data as Record<string, unknown>;

    if (modelId === 'minimax') {
      const choices = d.choices as Array<Record<string, unknown>> | undefined;
      if (choices && choices.length > 0) {
        const message = choices[0].message as Record<string, unknown> | undefined;
        if (message) {
          return {
            content: String(message.content || ''),
            toolCalls: this.parseToolCallsFromResponse(message.tool_calls)
          };
        }
      }
    }

    const choices = d.choices as Array<Record<string, unknown>> | undefined;
    if (choices && choices.length > 0) {
      const message = choices[0].message as Record<string, unknown> | undefined;
      if (message) {
        return {
          content: String(message.content || ''),
          toolCalls: this.parseToolCallsFromResponse(message.tool_calls)
        };
      }
    }

    const responseText = d.response as string | undefined;
    if (responseText) {
      return { content: responseText };
    }

    return null;
  }

  private parseToolCallsFromResponse(toolCalls: unknown): { name: string; arguments: Record<string, unknown> }[] | undefined {
    if (!toolCalls || !Array.isArray(toolCalls)) {
      return undefined;
    }

    return toolCalls.map((tc: unknown) => {
      const call = tc as Record<string, unknown>;
      if (call.function) {
        const func = call.function as Record<string, unknown>;
        return {
          name: String(func.name || ''),
          arguments: (func.arguments as Record<string, unknown>) || {}
        };
      }
      return {
        name: String(call.name || ''),
        arguments: (call.arguments as Record<string, unknown>) || {}
      };
    });
  }

  private getProxyUrl(apiUrl: string): string {
    if (apiUrl.includes('minimaxi.com')) {
      return '/api' + apiUrl.replace('https://api.minimaxi.com', '');
    }
    if (apiUrl.includes('sensenova.cn')) {
      return '/token' + apiUrl.replace('https://token.sensenova.cn', '');
    }
    return apiUrl;
  }

  parseToolCalls(response: string): { name: string; arguments: Record<string, unknown> }[] {
    const results: { name: string; arguments: Record<string, unknown> }[] = [];
    const regex = /<tool_call>([\s\S]*?)<\/tool_call>/g;
    let match;

    while ((match = regex.exec(response)) !== null) {
      try {
        const json = match[1].replace(/```json|```/g, '').trim();
        const parsed = JSON.parse(json);
        if (Array.isArray(parsed)) {
          results.push(...parsed);
        } else {
          results.push(parsed);
        }
      } catch {
        continue;
      }
    }

    return results;
  }

  getMessages(): AIMessage[] {
    return this.messages;
  }

  clearHistory(): void {
    this.messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  }
}

export const aiAgent = new AIAgent();
