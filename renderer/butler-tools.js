// 管家专用工具 Schema：文件工具（读全机、写限 butler_space）+ 对桌宠说话 + 强制下一轮。
export const BUTLER_FS_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'read_file',
      description: '读取主机上的任意文本文件（只读，不限路径）。支持 start_line/end_line 分段读取，或 query 搜索关键词定位行号；大文件先用 query 或分段读，避免撑爆上下文。相对路径按项目根目录解析。',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: '文件完整路径，或相对项目根目录的路径（如 butler_space/notes.md、main/fs-tools.js）' },
          start_line: { type: 'number', description: '可选：起始行号（从 1 开始；负数如 -100 表示倒数 100 行）' },
          end_line: { type: 'number', description: '可选：结束行号' },
          query: { type: 'string', description: '可选：关键词搜索（忽略大小写），返回命中行号及上下文' },
          context_lines: { type: 'number', description: '可选：配合 query，命中行上下各附带几行（默认 2，最大 10）' },
        },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'view_image',
      description: '查看主机上任意本地图片（只读，不限路径）。图片会等比缩放到最长边不超过 imageMaxEdge（默认 1920），以 JPEG/PNG 附在下一轮消息里直接给你看，不修改原文件。相对路径按项目根目录解析。',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: '图片完整路径，或相对项目根目录的路径（如 pet_space/generated/xxx.png）' },
          max_width: { type: 'number', description: '可选：最大宽，默认取 imageMaxEdge（默认 1920）' },
          max_height: { type: 'number', description: '可选：最大高，默认取 imageMaxEdge（默认 1920）' },
          quality: { type: 'number', description: '可选：JPEG 质量 1-100，默认 85' },
        },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_dir',
      description: '列出主机上任意目录里的文件和子目录（只读，不限路径）。相对路径按项目根目录解析。',
      parameters: {
        type: 'object',
        properties: { path: { type: 'string', description: '目录完整路径，或相对项目根目录的路径' } },
        required: ['path'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'file_tool',
      description: '对 butler_space/ 沙盒里的文件做写/追加/复制/删除操作（四合一）。write/append/delete 和 copy 的目标只能位于项目根目录下的 butler_space/（可含子目录）；copy 的源可以是主机任意可读文件/目录。改文件一小段优先用 edit_file。',
      parameters: {
        type: 'object',
        properties: {
          action: { type: 'string', enum: ['write', 'append', 'copy', 'delete'], description: 'write 覆盖写入 / append 追加 / copy 复制 / delete 删除' },
          path: { type: 'string', description: 'write/append/delete 用：目标路径，必须在 butler_space/ 内（可写绝对路径或 butler_space/...）' },
          content: { type: 'string', description: 'write/append 用：要写入或追加的文本内容' },
          src_path: { type: 'string', description: 'copy 用：源文件或目录路径，可为主机任意可读路径' },
          dest_path: { type: 'string', description: 'copy 用：目标路径，必须在 butler_space/ 内' },
        },
        required: ['action'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'edit_file',
      description: '只改文件中间的一小段：把 old_string 原样替换成 new_string。只能编辑项目根目录 butler_space/ 内的文件；old_string 必须与文件完全一致且默认唯一，出现多次需多给上下文或传 replace_all=true。',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: '目标路径，必须在 butler_space/ 内' },
          old_string: { type: 'string', description: '要被替换的原文片段（精确匹配，默认需唯一）' },
          new_string: { type: 'string', description: '替换成的新片段' },
          replace_all: { type: 'boolean', description: '可选：true 替换所有匹配；默认只替换唯一匹配' },
        },
        required: ['path', 'old_string', 'new_string'],
      },
    },
  },
];

export const BUTLER_SPEAK_TOOL = {
  type: 'function',
  function: {
    name: 'speak_to_pet',
    description: '跟桌宠说话。要给桌宠发消息时必须调用本工具，把要说的话放进 message；不要只在普通正文里写。用于回复桌宠主动找你说话、无限唤醒巡查报告，以及主人让你转告桌宠等场景；上下文压缩不要调用。',
    parameters: {
      type: 'object',
      properties: {
        message: { type: 'string', description: '要发给桌宠的话' },
      },
      required: ['message'],
    },
  },
};

export const BUTLER_NEXT_ROUND_TOOL = {
  type: 'function',
  function: {
    name: 'force_next_round',
    description: '强制立即结束当前无限唤醒轮次并开启下一轮。发现桌宠陷入死循环、反复做同一件事或继续当前轮没有意义时调用：调用后立即中止当前轮（不再等桌宠回复），压缩当前上下文生成今晚摘要，并带着压缩后的上下文进入下一轮。无限唤醒模式下可用，包括模式已开启但尚未点铃铛激活时（此时只换轮，不自动启动无限唤醒）；调用后不需要再调用 speak_to_pet。',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
};

export const BUTLER_TOOLS = [BUTLER_SPEAK_TOOL, BUTLER_NEXT_ROUND_TOOL, ...BUTLER_FS_TOOLS];