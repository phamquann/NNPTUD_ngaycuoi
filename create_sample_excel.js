const ExcelJS = require('exceljs');
const path = require('path');

async function createSampleExcel() {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Users');

    // Headers
    worksheet.addRow(['username', 'email']);

    // Sample data
    worksheet.addRow(['nguyenvana', 'nguyenvana@example.com']);
    worksheet.addRow(['lethib', 'lethib@example.com']);
    worksheet.addRow(['tranc', 'tranc@example.com']);

    const filePath = path.join(__dirname, 'user.xlsx');
    await workbook.xlsx.writeFile(filePath);
    console.log('File user.xlsx created successfully at ' + filePath);
}

createSampleExcel().catch(err => console.error(err));
