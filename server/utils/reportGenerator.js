const ExcelJS = require('exceljs');

exports.generateReport = async (event, registrations) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Attendance Report');

  // Add Event Details Header
  worksheet.addRow(['Event Title:', event.title]);
  worksheet.addRow(['Date:', new Date(event.date).toLocaleDateString(), 'Time:', event.time]);
  worksheet.addRow(['Venue:', event.venue]);
  worksheet.addRow(['']); // Empty row for spacing

  // Add Table Headers
  worksheet.addRow(['Student Name', 'Email', 'Department', 'Year', 'Registration Date', 'Attendance Status']);
  
  // Style Headers
  const headerRow = worksheet.getRow(5);
  headerRow.font = { bold: true };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  // Add Data
  registrations.forEach(reg => {
    worksheet.addRow([
      reg.name,
      reg.email,
      reg.department,
      reg.year,
      new Date(reg.registration_date).toLocaleString(),
      reg.attendance_status
    ]);
  });

  // Adjust column widths
  worksheet.columns.forEach(column => {
    column.width = 20;
  });

  // Generate Buffer
  const buffer = await workbook.xlsx.writeBuffer();
  return buffer;
};
