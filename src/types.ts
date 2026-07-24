export type AccountStatus = '在存' | '拟筹备' | '清算中' | '已终止';
export type ManagementType = '委内' | '委外';

export interface SpecialAccount {
  id: string; // Internal unique ID
  accountCode: string; // 专户代码 (唯一)
  accountName: string; // 专户名称
  investDepartment: string; // 投资部门
  investManager: string; // 投资经理 (支持多人逗号分隔)
  researcher: string; // 研究员 (支持多人逗号分隔)
  strategyGroup: string; // 策略小组
  
  managementType: ManagementType; // 委外委内
  managerName?: string; // 管理人名称 (委外专户)
  approvalQuota?: number; // 批复额度(亿元)
  approvalNumber?: string; // 批复编号

  categoryL1: string; // 一级分类
  categoryL2: string; // 二级分类
  categoryL3: string; // 三级分类
  
  strategyCode: string; // 策略代码
  benchmarkCode: string; // 业绩比较基准代码
  benchmarkName: string; // 业绩比较基准名称
  
  establishmentDate: string; // 成立日 (YYYY-MM-DD)
  evaluationStartDate: string; // 评价开始日 (YYYY-MM-DD)
  
  // 分析扩展字段
  status: AccountStatus; // 专户状态
  aum: number; // 资产规模(亿元)
  unitNav: number; // 最新单位净值
  cumulativeReturn: number; // 累计收益率(%)
  benchmarkReturn: number; // 基准收益率(%)
  excessReturn: number; // 超额收益率(%)
  riskLevel: 'R1 低风险' | 'R2 中低风险' | 'R3 中风险' | 'R4 中高风险' | 'R5 高风险';
  remarks?: string;
  updatedAt: string;
}

// 专户业绩分析 54个字段完整数据结构
export interface AccountPerformanceData {
  id: string;
  // 1. 基本信息 (8个)
  accountCode: string;         // 1. 专户代码
  accountName: string;         // 2. 专户名称
  categoryL1: string;          // 3. 一级分类
  categoryL2: string;          // 4. 二级分类
  categoryL3: string;          // 5. 三级分类
  tagCode: string;             // 6. 标签代码
  productType: string;         // 7. 产品类型 (委外/委内)
  benchmarkName: string;       // 8. 业绩比较基准
  managerName: string;          // 9. 专户管理人
  approvalQuota: number;        // 10. 批复额度(亿元)
  approvalNumber: string;       // 11. 批复编号
  strategyCode?: string;       // 策略代码

  // 2. 收益率(%) (7个)
  return1M: number;            // 9. 近1月收益率
  return3M: number;            // 10. 近3月收益率
  return6M: number;            // 11. 近6月收益率
  return1Y: number;            // 12. 近1年收益率
  returnYTD: number;           // 13. 今年以来收益率
  returnInception: number;     // 14. 成立以来收益率
  annualizedReturnYTD: number; // 15. 年化收益率（今年以来）

  // 3. 基准收益率(%) (5个)
  bmReturn1M: number;          // 16. 基准近1月收益率
  bmReturn3M: number;          // 17. 基准近3月收益率
  bmReturn6M: number;          // 18. 基准近6月收益率
  bmReturn1Y: number;          // 19. 基准近1年收益率
  bmReturnYTD: number;         // 20. 基准今年以来收益率

  // 4. 超额收益(%) (5个)
  excessReturn1M: number;      // 21. 近1月超额收益
  excessReturn3M: number;      // 22. 近3月超额收益
  excessReturn6M: number;      // 23. 近6月超额收益
  excessReturn1Y: number;      // 24. 近1年超额收益
  excessReturnYTD: number;     // 25. 今年以来超额收益

  // 5. 波动率(%) (6个)
  volatility1M: number;        // 26. 近1月波动率
  volatility3M: number;        // 27. 近3月波动率
  volatility6M: number;        // 28. 近6月波动率
  volatility1Y: number;        // 29. 近1年波动率
  volatilityYTD: number;       // 30. 今年以来波动率
  volatilityInception: number; // 31. 成立以来波动率

  // 6. 最大回撤(%) (6个)
  maxDrawdown1M: number;       // 32. 近1月最大回撤
  maxDrawdown3M: number;       // 33. 近3月最大回撤
  maxDrawdown6M: number;       // 34. 近6月最大回撤
  maxDrawdown1Y: number;       // 35. 近1年最大回撤
  maxDrawdownYTD: number;      // 36. 今年以来最大回撤
  maxDrawdownInception: number;// 37. 成立以来最大回撤

  // 7. 夏普比率 (6个)
  sharpe1M: number;            // 38. 近1月夏普比率
  sharpe3M: number;            // 39. 近3月夏普比率
  sharpe6M: number;            // 40. 近6月夏普比率
  sharpe1Y: number;            // 41. 近1年夏普比率
  sharpeYTD: number;           // 42. 今年以来夏普比率
  sharpeInception: number;     // 43. 成立以来夏普比率

  // 8. 卡玛比率 (6个)
  calmar1M: number;            // 44. 近1月卡玛比率
  calmar3M: number;            // 45. 近3月卡玛比率
  calmar6M: number;            // 46. 近6月卡玛比率
  calmar1Y: number;            // 47. 近1年卡玛比率
  calmarYTD: number;           // 48. 今年以来卡玛比率
  calmarInception: number;     // 49. 成立以来卡玛比率

  // 9. 资产信息 (5个)
  navAmount: number;           // 50. 资产净值(亿)
  unitNav: number;             // 51. 单位净值
  startDate: string;           // 52. 运作开始日
  endDate: string;             // 53. 到期日期
  navDate: string;             // 54. 最新净值日
}

export interface CascadingCategories {
  [level1: string]: {
    [level2: string]: string[];
  };
}

export interface FilterState {
  keyword: string; // 模糊搜索代码或名称
  accountCode: string;
  accountName: string;
  investDepartment: string;
  investManager: string;
  managementType: string;
  categoryL1: string;
  categoryL2: string;
  categoryL3: string;
  strategyCode: string;
  benchmarkKeyword: string;
  status: string;
  dateType: 'establishmentDate' | 'evaluationStartDate';
  startDate: string;
  endDate: string;
}

export interface ImportErrorLog {
  row: number;
  field: string;
  accountCode?: string;
  reason: string;
}

export interface ImportResult {
  total: number;
  successCount: number;
  failCount: number;
  errors: ImportErrorLog[];
  importedAccounts: SpecialAccount[];
}
