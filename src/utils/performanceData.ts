import { SpecialAccount, AccountPerformanceData } from '../types';

/**
 * Deterministic pseudo-random number generator based on string seed
 */
function hashSeed(seedStr: string): number {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash << 5) - hash + seedStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) / 2147483647;
}

export function generatePerformanceData(account: SpecialAccount): AccountPerformanceData {
  const seed = account.accountCode || account.id;
  const rand1 = hashSeed(seed + '1');
  const rand2 = hashSeed(seed + '2');
  const rand3 = hashSeed(seed + '3');
  const rand4 = hashSeed(seed + '4');

  // Base return from account.cumulativeReturn
  const cumReturn = account.cumulativeReturn || 5.2;
  const bmCumReturn = account.benchmarkReturn || 2.8;

  // 1. 基本信息 (8个)
  const accountCode = account.accountCode;
  const accountName = account.accountName;
  const categoryL1 = account.categoryL1;
  const categoryL2 = account.categoryL2;
  const categoryL3 = account.categoryL3;
  const tagCode = `TAG-${accountCode.replace(/\D/g, '').slice(0, 4) || '1001'}`;
  const productType = account.managementType || '委内';
  const benchmarkName = account.benchmarkName || '沪深300指数';
  const managerName = account.managerName || '——';
  const approvalQuota = account.approvalQuota ?? 0;
  const approvalNumber = account.approvalNumber || '——';

  // 2. 收益率(%) (7个)
  const return1M = Number((0.3 + rand1 * 1.2 - 0.2).toFixed(2));
  const return3M = Number((1.1 + rand2 * 2.5 - 0.5).toFixed(2));
  const return6M = Number((2.4 + rand3 * 3.8 - 0.8).toFixed(2));
  const return1Y = Number((4.5 + rand4 * 5.2 - 1.2).toFixed(2));
  const returnYTD = Number((cumReturn * 0.72 + rand1 * 0.8).toFixed(2));
  const returnInception = Number(cumReturn.toFixed(2));
  const annualizedReturnYTD = Number((returnYTD * 1.68).toFixed(2));

  // 3. 基准收益率(%) (5个)
  const bmReturn1M = Number((0.2 + rand2 * 0.6).toFixed(2));
  const bmReturn3M = Number((0.8 + rand3 * 1.2).toFixed(2));
  const bmReturn6M = Number((1.5 + rand4 * 1.8).toFixed(2));
  const bmReturn1Y = Number((2.8 + rand1 * 2.2).toFixed(2));
  const bmReturnYTD = Number(bmCumReturn.toFixed(2));

  // 4. 超额收益(%) (5个)
  const excessReturn1M = Number((return1M - bmReturn1M).toFixed(2));
  const excessReturn3M = Number((return3M - bmReturn3M).toFixed(2));
  const excessReturn6M = Number((return6M - bmReturn6M).toFixed(2));
  const excessReturn1Y = Number((return1Y - bmReturn1Y).toFixed(2));
  const excessReturnYTD = Number((returnYTD - bmReturnYTD).toFixed(2));

  // 5. 波动率(%) (6个)
  const isEquity = categoryL1.includes('权益') || categoryL1.includes('混合');
  const baseVol = isEquity ? 12.5 : 2.8;
  const volatility1M = Number((baseVol * (0.8 + rand1 * 0.4)).toFixed(2));
  const volatility3M = Number((baseVol * (0.85 + rand2 * 0.35)).toFixed(2));
  const volatility6M = Number((baseVol * (0.9 + rand3 * 0.3)).toFixed(2));
  const volatility1Y = Number((baseVol * (0.95 + rand4 * 0.25)).toFixed(2));
  const volatilityYTD = Number((baseVol * (0.92 + rand1 * 0.28)).toFixed(2));
  const volatilityInception = Number((baseVol * 1.05).toFixed(2));

  // 6. 最大回撤(%) (6个)
  const baseDd = isEquity ? -8.5 : -1.2;
  const maxDrawdown1M = Number((baseDd * (0.3 + rand1 * 0.4)).toFixed(2));
  const maxDrawdown3M = Number((baseDd * (0.5 + rand2 * 0.4)).toFixed(2));
  const maxDrawdown6M = Number((baseDd * (0.7 + rand3 * 0.3)).toFixed(2));
  const maxDrawdown1Y = Number((baseDd * (0.85 + rand4 * 0.25)).toFixed(2));
  const maxDrawdownYTD = Number((baseDd * (0.8 + rand1 * 0.3)).toFixed(2));
  const maxDrawdownInception = Number((baseDd * 1.2).toFixed(2));

  // 7. 夏普比率 (6个)
  const calcSharpe = (ret: number, vol: number) => {
    const rf = 1.8; // 1.8% risk free rate
    if (vol === 0) return 0;
    return Number(((ret - rf) / vol).toFixed(2));
  };
  const sharpe1M = calcSharpe(return1M * 12, volatility1M);
  const sharpe3M = calcSharpe(return3M * 4, volatility3M);
  const sharpe6M = calcSharpe(return6M * 2, volatility6M);
  const sharpe1Y = calcSharpe(return1Y, volatility1Y);
  const sharpeYTD = calcSharpe(annualizedReturnYTD, volatilityYTD);
  const sharpeInception = calcSharpe(returnInception, volatilityInception);

  // 8. 卡玛比率 (6个)
  const calcCalmar = (ret: number, dd: number) => {
    const absDd = Math.abs(dd);
    if (absDd === 0) return 0;
    return Number((ret / absDd).toFixed(2));
  };
  const calmar1M = calcCalmar(return1M * 12, maxDrawdown1M);
  const calmar3M = calcCalmar(return3M * 4, maxDrawdown3M);
  const calmar6M = calcCalmar(return6M * 2, maxDrawdown6M);
  const calmar1Y = calcCalmar(return1Y, maxDrawdown1Y);
  const calmarYTD = calcCalmar(annualizedReturnYTD, maxDrawdownYTD);
  const calmarInception = calcCalmar(returnInception, maxDrawdownInception);

  // 9. 资产信息 (5个)
  const navAmount = Number((account.aum || 10.0).toFixed(2));
  const unitNav = Number((account.unitNav || 1.052).toFixed(4));
  const startDate = account.establishmentDate || '2023-01-15';
  const endDate = account.status === '清算中'
    ? '2026-08-31'
    : account.status === '已终止'
    ? '2026-06-30'
    : (() => {
        const establishedYear = parseInt(account.establishmentDate?.slice(0, 4) || '2023', 10);
        return `${establishedYear + 5}-12-31`;
      })();
  const navDate = '2026-07-21';

  return {
    id: account.id,
    accountCode,
    accountName,
    categoryL1,
    categoryL2,
    categoryL3,
    tagCode,
    productType,
    benchmarkName,
    managerName,
    approvalQuota,
    approvalNumber,
    strategyCode: account.strategyCode || '',

    return1M,
    return3M,
    return6M,
    return1Y,
    returnYTD,
    returnInception,
    annualizedReturnYTD,

    bmReturn1M,
    bmReturn3M,
    bmReturn6M,
    bmReturn1Y,
    bmReturnYTD,

    excessReturn1M,
    excessReturn3M,
    excessReturn6M,
    excessReturn1Y,
    excessReturnYTD,

    volatility1M,
    volatility3M,
    volatility6M,
    volatility1Y,
    volatilityYTD,
    volatilityInception,

    maxDrawdown1M,
    maxDrawdown3M,
    maxDrawdown6M,
    maxDrawdown1Y,
    maxDrawdownYTD,
    maxDrawdownInception,

    sharpe1M,
    sharpe3M,
    sharpe6M,
    sharpe1Y,
    sharpeYTD,
    sharpeInception,

    calmar1M,
    calmar3M,
    calmar6M,
    calmar1Y,
    calmarYTD,
    calmarInception,

    navAmount,
    unitNav,
    startDate,
    endDate,
    navDate
  };
}
