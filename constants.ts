import { Company, RequestStatus, Scenario, KnowledgeBase } from './types';

export const MOCK_DATA: Company[] = [
  {
    id: 2,
    name: "腾讯科技",
    initial: "腾",
    initialBgColor: "bg-blue-50",
    initialTextColor: "text-blue-600",
    initialBorderColor: "border-blue-100",
    contactName: "张伟",
    phoneNumber: "138-0000-0000",
    region: "华南",
    teamSize: "10,000+",
    status: RequestStatus.PendingImpl,
    authLink: "https://auth.saas-ai.com/verify/token=tencent_456",
    createTime: "2023-09-28",
    files: [
      { name: "需求调研表.pdf", size: "2.4 MB", type: "pdf" },
      { name: "员工名单.doc", size: "1.1 MB", type: "doc" }
    ]
  },
  {
    id: 3,
    name: "阿里巴巴",
    initial: "阿",
    initialBgColor: "bg-orange-50",
    initialTextColor: "text-orange-600",
    initialBorderColor: "border-orange-100",
    contactName: "李娜",
    phoneNumber: "139-1234-5678",
    region: "华东",
    teamSize: "10,000+",
    status: RequestStatus.Implementing,
    authLink: "https://auth.saas-ai.com/verify/token=ali_789",
    createTime: "2023-09-15",
    files: [
      { name: "实施方案V1.pdf", size: "3.5 MB", type: "pdf" },
      { name: "培训录音.mp3", size: "15.2 MB", type: "mp3" }
    ]
  },
  {
    id: 4,
    name: "百度在线",
    initial: "百",
    initialBgColor: "bg-blue-50",
    initialTextColor: "text-blue-600",
    initialBorderColor: "border-blue-100",
    contactName: "陈敏",
    phoneNumber: "136-5555-8888",
    region: "西南",
    teamSize: "5,000+",
    status: RequestStatus.Delivered,
    authLink: "https://auth.saas-ai.com/verify/token=baidu_000",
    createTime: "2023-08-20",
    files: [
      { name: "验收报告.pdf", size: "1.8 MB", type: "pdf" },
      { name: "最终配置单.doc", size: "0.5 MB", type: "doc" },
      { name: "项目复盘会议.mp3", size: "24.1 MB", type: "mp3" }
    ]
  }
];

export const MOCK_SCENARIOS: Scenario[] = [
  {
    id: 101,
    title: "【情景模拟】药店店员关联销售实战（草晶华鱼腥草专题）",
    coverGradient: "from-blue-400 to-indigo-500",
    icon: "medication",
    isOfficial: true,
    author: "闫显光",
    updatedAt: "2025-12-19 11:02:07",
    tag: "情景模拟"
  },
  {
    id: 102,
    title: "【情景模拟】药店店员关联销售实战（黄芪专题）",
    coverGradient: "from-indigo-400 to-purple-500",
    icon: "local_pharmacy",
    isOfficial: true,
    author: "闫显光",
    updatedAt: "2025-12-24 11:34:08",
    tag: "情景模拟"
  },
  {
    id: 103,
    title: "连锁中式餐饮前厅服务人员标准接待流程训练",
    coverGradient: "from-orange-300 to-amber-500",
    icon: "restaurant",
    isOfficial: true,
    author: "体验账号",
    updatedAt: "2025-11-25 16:41:45",
    tag: "官方"
  },
  {
    id: 201,
    title: "腾讯-高级产品经理面试实战演练",
    coverGradient: "from-blue-500 to-blue-700",
    icon: "psychology",
    isOfficial: false,
    companyId: 2, // Tencent
    author: "张伟",
    updatedAt: "2025-12-25 10:00:00",
    tag: "面试陪练"
  },
  {
    id: 202,
    title: "腾讯云销售话术-政务行业",
    coverGradient: "from-cyan-400 to-blue-500",
    icon: "cloud",
    isOfficial: false,
    companyId: 2, // Tencent
    author: "张伟",
    updatedAt: "2025-12-20 09:30:00",
    tag: "销售话术"
  },
  {
    id: 301,
    title: "阿里铁军销售基本功-破冰",
    coverGradient: "from-orange-400 to-red-500",
    icon: "handshake",
    isOfficial: false,
    companyId: 3, // Alibaba
    author: "李娜",
    updatedAt: "2025-12-22 14:15:00",
    tag: "销售培训"
  },
  {
    id: 401,
    title: "物流大客户销售-初次拜访",
    coverGradient: "from-indigo-500 to-purple-600",
    icon: "local_shipping",
    isOfficial: false,
    companyId: 4, // Baidu (repurposed for example)
    author: "陈敏",
    updatedAt: "2025-11-24 10:10:06",
    tag: "情景模拟"
  },
  {
    id: 402,
    title: "百度-新员工入职指引(草稿)",
    coverGradient: "from-blue-400 to-cyan-500",
    icon: "badge",
    isOfficial: false,
    companyId: 4,
    author: "陈敏",
    updatedAt: "2025-12-26 09:15:00",
    tag: "入职培训",
    status: 'draft'
  },
  {
    id: 501,
    title: "【情景模拟】物业费柔性催收与服务沟通",
    coverGradient: "from-pink-400 to-rose-500",
    icon: "support_agent",
    isOfficial: true,
    author: "闫显光",
    updatedAt: "2025-12-23 13:47:19",
    tag: "情景模拟"
  }
];

export const MOCK_KNOWLEDGE_BASES: KnowledgeBase[] = [
  { id: 'kb1', name: '通用销售话术', type: 'doc', desc: '该知识库包含了针对不同行业客户的标准化销售沟通技巧与话术模板，旨在提高转化效率。', docCount: 12, tags: ['销售', '话术'] },
  { id: 'kb2', name: '产品知识库', type: 'doc', desc: '详细记录了核心产品的功能参数、应用场景、优势对比及常见问题解答，是产品培训的核心参考。', docCount: 8, tags: ['产品', 'SOP'] },
  { id: 'kb3', name: '吸烟的唯一目的是上瘾，这样就...', type: 'doc', desc: '关于行为心理学与成瘾机制的深度分析资料，用于辅助心理疏导与特定场景下的沟通。', docCount: 1, tags: ['心理学'] },
  { id: 'kb4', name: '人类思维所存在的一个重要问题...', type: 'doc', desc: '认知偏差与决策科学相关的理论研究，旨在提升思维敏捷性与复杂对话中的逻辑判断。', docCount: 3, tags: ['认知', '思维'] },
  { id: 'kb5', name: '企点培训', type: 'doc', desc: '针对新入职员工的业务流程培训手册，涵盖从获客到转化的全流程服务细节。', docCount: 20, tags: ['培训', '流程'] },
  { id: 'kb6', name: '稀缺，是“拥有”少于“需要”的感...', type: 'doc', desc: '关于资源稀缺性对人类行为影响的社会学研究，适用于营销心理学与策略制定。', docCount: 2, tags: ['营销', '心理'] },
];