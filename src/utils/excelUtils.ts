import ExcelJS from 'exceljs';
import { SpecialAccount, ImportResult, ImportErrorLog } from '../types';

export const EXCEL_COLUMNS = [
  { header: '专户代码(*)', key: 'accountCode', width: 14 },
  { header: '专户名称(*)', key: 'accountName', width: 26 },
  { header: '投资部门(*)', key: 'investDepartment', width: 18 },
  { header: '投资经理(*)', key: 'investManager', width: 16 },
  { header: '委外委内(*)', key: 'managementType', width: 12 },
  { header: '一级分类(*)', key: 'categoryL1', width: 16 },
  { header: '二级分类(*)', key: 'categoryL2', width: 16 },
  { header: '三级分类(*)', key: 'categoryL3', width: 16 },
  { header: '策略代码', key: 'strategyCode', width: 14 },
  { header: '策略小组', key: 'strategyGroup', width: 16 },
  { header: '基准代码', key: 'benchmarkCode', width: 14 },
  { header: '业绩比较基准名称', key: 'benchmarkName', width: 30 },
  { header: '管理人名称(委外)', key: 'managerName', width: 18 },
  { header: '研究员', key: 'researcher', width: 16 },
  { header: '成立日(YYYY-MM-DD)', key: 'establishmentDate', width: 18 },
  { header: '评价开始日(YYYY-MM-DD)', key: 'evaluationStartDate', width: 20 },
  { header: '专户状态', key: 'status', width: 12 },
  { header: '资产规模(亿)', key: 'aum', width: 14 },
  { header: '单位净值', key: 'unitNav', width: 12 },
  { header: '风险等级', key: 'riskLevel', width: 14 },
  { header: '备注', key: 'remarks', width: 24 }
];

export async function exportAccountsToExcel(accounts: SpecialAccount[], fileName = '专户基础信息导出表.xlsx') {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('专户基础信息表');

  // Title Row
  worksheet.mergeCells('A1:U1');
  const titleCell = worksheet.getCell('A1');
  titleCell.value = '专户基础信息与分析数据表';
  titleCell.font = { name: 'Microsoft YaHei', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6B21A8' } }; // Purple header
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(1).height = 36;

  // Columns Configuration
  worksheet.getRow(2).values = EXCEL_COLUMNS.map(c => c.header);
  worksheet.getRow(2).height = 26;
  const headerRow = worksheet.getRow(2);
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Microsoft YaHei', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF7E22CE' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFD8B4FE' } },
      left: { style: 'thin', color: { argb: 'FFD8B4FE' } },
      bottom: { style: 'thin', color: { argb: 'FFD8B4FE' } },
      right: { style: 'thin', color: { argb: 'FFD8B4FE' } }
    };
  });

  // Data Rows
  accounts.forEach((acc, index) => {
    const row = worksheet.addRow([
      acc.accountCode,
      acc.accountName,
      acc.investDepartment,
      acc.investManager,
      acc.managementType,
      acc.categoryL1,
      acc.categoryL2,
      acc.categoryL3,
      acc.strategyCode || '',
      acc.strategyGroup || '',
      acc.benchmarkCode || '',
      acc.benchmarkName || '',
      acc.managerName || '',
      acc.researcher || '',
      acc.establishmentDate || '',
      acc.evaluationStartDate || '',
      acc.status || '在存',
      acc.aum || 0,
      acc.unitNav || 1.0,
      acc.riskLevel || 'R2 中低风险',
      acc.remarks || ''
    ]);

    row.height = 22;
    const isEven = index % 2 === 0;
    row.eachCell((cell) => {
      cell.font = { name: 'Microsoft YaHei', size: 10 };
      cell.alignment = { vertical: 'middle' };
      if (isEven) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBF7FF' } };
      }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE9D5FF' } },
        left: { style: 'thin', color: { argb: 'FFE9D5FF' } },
        bottom: { style: 'thin', color: { argb: 'FFE9D5FF' } },
        right: { style: 'thin', color: { argb: 'FFE9D5FF' } }
      };
    });
  });

  // Apply column widths
  EXCEL_COLUMNS.forEach((col, idx) => {
    worksheet.getColumn(idx + 1).width = col.width;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function downloadExcelTemplate() {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('专户信息导入模板');

  worksheet.mergeCells('A1:U1');
  const title = worksheet.getCell('A1');
  title.value = '专户基础信息导入标准模板（带*字段为必填项）';
  title.font = { name: 'Microsoft YaHei', size: 14, bold: true, color: { argb: 'FFFFFFFF' } };
  title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF6B21A8' } };
  title.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(1).height = 30;

  worksheet.getRow(2).values = EXCEL_COLUMNS.map(c => c.header);
  worksheet.getRow(2).height = 24;
  worksheet.getRow(2).eachCell(cell => {
    cell.font = { name: 'Microsoft YaHei', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF9333EA' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });

  // Add 2 Sample Rows
  const sample1 = [
    'YK8008', '仰口稳健增强8号专户', '固定收益投资部', '张永建', '委内',
    '固定收益类', '纯债策略', '中长期纯债', 'ST-FI-02', '固收精选组',
    'BM-CBI-01', '中债综合全价指数*100%', '', '王聪',
    '2024-05-01', '2024-05-10', '在存', 10.0, 1.0150, 'R2 中低风险', '样例数据1'
  ];
  const sample2 = [
    'YK8009', '仰口博时定制信用专户', '委外投资专户部', '刘晨', '委外',
    '固定收益类', '信用策略', '高等级信用', 'ST-CR-01', '多元委外组',
    'BM-CBI-02', '中债高信用等级债券财富指数*100%', '博时基金', '孙哲',
    '2024-06-15', '2024-07-01', '在存', 15.5, 1.0230, 'R2 中低风险', '样例数据2'
  ];

  worksheet.addRow(sample1);
  worksheet.addRow(sample2);

  EXCEL_COLUMNS.forEach((col, idx) => {
    worksheet.getColumn(idx + 1).width = col.width;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = '专户基础信息导入模板.xlsx';
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function parseExcelImport(file: File, existingAccounts: SpecialAccount[]): Promise<ImportResult> {
  const existingCodeMap = new Set(existingAccounts.map(a => a.accountCode.trim().toUpperCase()));
  const newAccountCodeMap = new Set<string>();

  const buffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new Error('工作表为空或无法读取 Excel 数据');
  }

  const errors: ImportErrorLog[] = [];
  const importedAccounts: SpecialAccount[] = [];

  // Determine header row index
  let headerRowIndex = 2;
  const row1 = worksheet.getRow(1);
  const firstVal = String(row1.getCell(1).value || '');
  if (firstVal.includes('专户代码') || firstVal.includes('专户名称')) {
    headerRowIndex = 1;
  }

  const totalRows = worksheet.rowCount;
  let dataRowCount = 0;

  for (let r = headerRowIndex + 1; r <= totalRows; r++) {
    const row = worksheet.getRow(r);
    // Check if row is empty
    const codeVal = String(row.getCell(1).value || '').trim();
    const nameVal = String(row.getCell(2).value || '').trim();
    if (!codeVal && !nameVal) continue;

    dataRowCount++;
    const rowNum = r;

    // Extract raw fields
    const accountCode = codeVal;
    const accountName = nameVal;
    const investDepartment = String(row.getCell(3).value || '').trim();
    const investManager = String(row.getCell(4).value || '').trim();
    const managementTypeRaw = String(row.getCell(5).value || '').trim();
    const categoryL1 = String(row.getCell(6).value || '').trim();
    const categoryL2 = String(row.getCell(7).value || '').trim();
    const categoryL3 = String(row.getCell(8).value || '').trim();
    const strategyCode = String(row.getCell(9).value || '').trim();
    const strategyGroup = String(row.getCell(10).value || '').trim();
    const benchmarkCode = String(row.getCell(11).value || '').trim();
    const benchmarkName = String(row.getCell(12).value || '').trim();
    const managerName = String(row.getCell(13).value || '').trim();
    const researcher = String(row.getCell(14).value || '').trim();
    const establishmentDate = parseDateVal(row.getCell(15).value);
    const evaluationStartDate = parseDateVal(row.getCell(16).value);
    const statusRaw = String(row.getCell(17).value || '').trim();
    const aumRaw = parseFloat(String(row.getCell(18).value || '10'));
    const unitNavRaw = parseFloat(String(row.getCell(19).value || '1.0'));
    const riskLevelRaw = String(row.getCell(20).value || '').trim();
    const remarks = String(row.getCell(21).value || '').trim();

    let hasError = false;

    // Validation
    if (!accountCode) {
      errors.push({ row: rowNum, field: '专户代码', accountCode: '空', reason: '专户代码不能为空' });
      hasError = true;
    } else if (existingCodeMap.has(accountCode.toUpperCase()) || newAccountCodeMap.has(accountCode.toUpperCase())) {
      errors.push({ row: rowNum, field: '专户代码', accountCode, reason: '专户代码在系统中或导入文件重复' });
      hasError = true;
    }

    if (!accountName) {
      errors.push({ row: rowNum, field: '专户名称', accountCode, reason: '专户名称不能为空' });
      hasError = true;
    }

    if (!investDepartment) {
      errors.push({ row: rowNum, field: '投资部门', accountCode, reason: '投资部门不能为空' });
      hasError = true;
    }

    if (!investManager) {
      errors.push({ row: rowNum, field: '投资经理', accountCode, reason: '投资经理不能为空' });
      hasError = true;
    }

    if (!categoryL1 || !categoryL2 || !categoryL3) {
      errors.push({ row: rowNum, field: '三级分类', accountCode, reason: '一级、二级及三级分类不能为空' });
      hasError = true;
    }

    if (hasError) continue;

    // Normalize values
    const managementType = managementTypeRaw === '委外' ? '委外' : '委内';
    const status = (['在存', '拟筹备', '清算中', '已终止'].includes(statusRaw) ? statusRaw : '在存') as any;

    newAccountCodeMap.add(accountCode.toUpperCase());

    importedAccounts.push({
      id: 'YK-IMP-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      accountCode,
      accountName,
      investDepartment,
      investManager,
      researcher,
      strategyGroup: strategyGroup || '未分组',
      managementType,
      managerName: managementType === '委外' ? (managerName || '未关联管理人') : '',
      categoryL1,
      categoryL2,
      categoryL3,
      strategyCode: strategyCode || 'ST-DEFAULT',
      benchmarkCode: benchmarkCode || 'BM-STD',
      benchmarkName: benchmarkName || '中债综合全价指数',
      establishmentDate: establishmentDate || new Date().toISOString().split('T')[0],
      evaluationStartDate: evaluationStartDate || establishmentDate || new Date().toISOString().split('T')[0],
      status,
      aum: isNaN(aumRaw) ? 10.0 : aumRaw,
      unitNav: isNaN(unitNavRaw) ? 1.0000 : unitNavRaw,
      cumulativeReturn: Number(((unitNavRaw - 1) * 100).toFixed(2)),
      benchmarkReturn: 5.0,
      excessReturn: Number(((unitNavRaw - 1) * 100 - 5.0).toFixed(2)),
      riskLevel: (riskLevelRaw as any) || 'R2 中低风险',
      remarks,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    });
  }

  return {
    total: dataRowCount,
    successCount: importedAccounts.length,
    failCount: errors.length,
    errors,
    importedAccounts
  };
}

function parseDateVal(val: any): string {
  if (!val) return '';
  if (val instanceof Date) {
    return val.toISOString().split('T')[0];
  }
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  if (/^\d{8}$/.test(str)) {
    return `${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`;
  }
  return str;
}
