
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import dayjs from "dayjs";
const exportExcel = async (data, period) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Payrolls");

    worksheet.columns = [
        { header: "Nhân viên", key: "employee", width: 25 },
        { header: "Đợt", key: "period", width: 12 },
        { header: "Lương gốc", key: "baseSalary", width: 15 },
        { header: "Cộng thêm", key: "extra", width: 15 },
        { header: "Khấu trừ", key: "deduct", width: 15 },
        { header: "Thực lĩnh", key: "netSalary", width: 15 },
        { header: "Ngày thanh toán", key: "paidAt", width: 20 },
    ];

    data.forEach((p) => {
        const bonus = p.bonus?.reduce((s, b) => s + (b.amount || 0), 0) || 0;
        const allowance = p.allowances?.reduce((s, a) => s + (a.amount || 0), 0) || 0;
        const deduct = p.deductions?.reduce((s, d) => s + (d.amount || 0), 0) || 0;

        worksheet.addRow({
            employee: p.employee?.name || "",
            period: p.period,
            baseSalary: p.baseSalary || 0,
            extra: bonus + allowance,
            deduct,
            netSalary: p.netSalary || 0,
            paidAt: p.paidAt ? dayjs(p.paidAt).format("DD/MM/YYYY") : "Chưa thanh toán",
        });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const fileName = period ? `payrolls_${period}.xlsx` : "payrolls_all.xlsx";
    saveAs(new Blob([buffer]), fileName);
};