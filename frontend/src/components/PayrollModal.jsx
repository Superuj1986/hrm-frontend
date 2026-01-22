
import React, { useEffect, useState } from "react";
import { 
    Modal, 
    Tabs, 
    Table, 
    Button, 
    Card, 
    Row, 
    Col, 
    Statistic, 
    Space, 
    Typography,
    Spin,
    Divider
} from "antd";
import { 
    DollarOutlined, 
    UserOutlined, 
    FileExcelOutlined, 
    CheckCircleOutlined,
    CalculatorOutlined
} from "@ant-design/icons";
import axios from "axios";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import dayjs from "dayjs";
import {toast} from "react-toastify";
const { Title, Text } = Typography;

const PayrollModal = ({ open, onClose, period }) => {
    const [payrolls, setPayrolls] = useState([]);
    const [loading, setLoading] = useState(false);
    const [paying, setPaying] = useState(false);

    useEffect(() => {
        if (open && period) {
            setLoading(true);
            axios
                .get(`http://localhost:8080/api/payrolls/preview-all?period=${period}`)
                .then((res) => setPayrolls(res.data))
                .catch((err) => console.error(err))
                .finally(() => setLoading(false));
        }
    }, [open, period]);

    useEffect(() => {
        if (!open) {
            setPayrolls([]);
        }
    }, [open]);

    const unpaidPayrolls = payrolls.filter(p => !p.paidAt);
    
    const totalGross = unpaidPayrolls.reduce((sum, p) => sum + (p.grossSalary || 0), 0);
    const totalNet = unpaidPayrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
    const hasPaidData = payrolls.length > 0 && payrolls.every(p => p.paidAt);

    const formatMoney = (val) =>
        val != null ? val.toLocaleString("vi-VN") + " đ" : "-";

    const exportExcel = async () => {
        if (!unpaidPayrolls || unpaidPayrolls.length === 0) {
            toast.warning("Không có dữ liệu để xuất");
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(`Payroll_${period}`);

        worksheet.columns = [
            { header: "Nhân viên", key: "employee", width: 25 },
            { header: "Lương cơ bản", key: "baseSalary", width: 15 },
            { header: "Phụ cấp", key: "allowances", width: 20 },
            { header: "Thưởng", key: "bonus", width: 20 },
            { header: "Kỷ luật", key: "deductions", width: 20 },
            { header: "Tổng lương gộp", key: "grossSalary", width: 18 },
            { header: "Tổng lương thực lĩnh", key: "netSalary", width: 18 },
        ];

        worksheet.getColumn("baseSalary").numFmt = '#,##0 "đ"';
        worksheet.getColumn("grossSalary").numFmt = '#,##0 "đ"';
        worksheet.getColumn("netSalary").numFmt = '#,##0 "đ"';

        unpaidPayrolls.forEach((p) => {
            const allowanceStr =
                p.allowances?.map((a) => `${a.name}: ${a.amount?.toLocaleString("vi-VN")} đ`).join(", ") || "-";
            const bonusStr =
                p.bonus?.map((b) => `${b.reason}: ${b.amount?.toLocaleString("vi-VN")} đ`).join(", ") || "-";
            const deductStr =
                p.deductions?.map((d) => `${d.reason}: ${d.amount?.toLocaleString("vi-VN")} đ`).join(", ") || "-";

            worksheet.addRow({
                employee: p.employee?.name || "",
                baseSalary: p.baseSalary || 0,
                allowances: allowanceStr,
                bonus: bonusStr,
                deductions: deductStr,
                grossSalary: p.grossSalary || 0,
                netSalary: p.netSalary || 0,
            });
        });

        worksheet.addRow([]);

        const totalGross = unpaidPayrolls.reduce((sum, p) => sum + (p.grossSalary || 0), 0);
        const totalNet = unpaidPayrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
        const totalEmployees = unpaidPayrolls.length;

        worksheet.addRow(["Tổng lương gộp", totalGross]);
        worksheet.addRow(["Tổng lương thực lĩnh", totalNet]);
        worksheet.addRow(["Số nhân viên", totalEmployees]);
        const lastRow = worksheet.lastRow;
        lastRow.font = { bold: true };
        worksheet.getRow(lastRow.number - 1).font = { bold: true };
        worksheet.getRow(lastRow.number - 2).font = { bold: true };
        worksheet.getCell(`B${lastRow.number - 2}`).numFmt = '#,##0 "đ"';
        worksheet.getCell(`G${lastRow.number - 1}`).numFmt = '#,##0 "đ"';

        const buffer = await workbook.xlsx.writeBuffer();
        saveAs(new Blob([buffer]), `payroll_${period}.xlsx`);
    };

    const columnsList = [
        { title: "Nhân viên", dataIndex: ["employee", "name"], key: "employee" },
        { title: "Lương cơ bản", dataIndex: "baseSalary", key: "baseSalary", render: formatMoney },
        {
            title: "Phụ cấp",
            dataIndex: "allowances",
            key: "allowances",
            render: (allowances) =>
                formatMoney(allowances?.reduce((sum, a) => sum + (a.amount || 0), 0)),
        },
        {
            title: "Thưởng",
            dataIndex: "bonus",
            key: "bonus",
            render: (bonus) =>
                formatMoney(bonus?.reduce((sum, b) => sum + (b.amount || 0), 0)),
        },
        {
            title: "Kỷ luật",
            dataIndex: "deductions",
            key: "deductions",
            render: (deductions) =>
                formatMoney(deductions?.reduce((sum, d) => sum + (d.amount || 0), 0)),
        },
        { title: "Tổng lương gộp", dataIndex: "grossSalary", key: "grossSalary", render: formatMoney },
        { title: "Tổng lương thực lĩnh", dataIndex: "netSalary", key: "netSalary", render: formatMoney },
    ];

    const handlePayAll = async () => {
        if (hasPaidData) {
            toast.warning("Kỳ lương này đã được thanh toán rồi!");
            return;
        }

        setPaying(true);
        try {
            const res = await axios.post(
                `http://localhost:8080/api/payrolls/pay-period?period=${period}`
            );
            toast.success("Thanh toán thành công");
            onClose(true);
        } catch (err) {
            console.error(err);
            toast.error("Thanh toán thất bại");
        } finally {
            setPaying(false);
        }
    };

    return (
        <Modal
            title={
                <Space>
                    <CalculatorOutlined style={{ color: '#1890ff' }} />
                    <Title level={4} style={{ margin: 0 }}>
                        Kết quả tính lương tháng {period}
                    </Title>
                </Space>
            }
            open={open}
            onCancel={() => onClose(false)}
            footer={null}
            width={1200}
            style={{ top: 20 }}
            styles={{
                body: {
                    maxHeight: '80vh', 
                    overflow: 'hidden',
                    padding: '24px'
                }
            }}
        >
            <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                height: '100%',
                gap: '16px'
            }}>
                {loading && (
                    <div style={{ 
                        textAlign: 'center', 
                        padding: '60px',
                        background: '#fafafa',
                        borderRadius: '8px',
                        border: '1px solid #f0f0f0'
                    }}>
                        <Spin size="large" />
                        <div style={{ marginTop: '16px' }}>
                            <Title level={4} style={{ color: '#1890ff', margin: 0 }}>
                                Đang tải dữ liệu lương...
                            </Title>
                            <Text type="secondary">
                                Vui lòng chờ trong giây lát
                            </Text>
                        </div>
                    </div>
                )}

                {!loading && unpaidPayrolls.length === 0 && payrolls.length > 0 && (
                    <div style={{ 
                        textAlign: 'center', 
                        padding: '40px',
                        background: '#f6ffed',
                        borderRadius: '8px',
                        border: '1px solid #b7eb8f'
                    }}>
                        <CheckCircleOutlined style={{ fontSize: '48px', color: '#52c41a', marginBottom: '16px' }} />
                        <Title level={4} style={{ color: '#52c41a', margin: 0 }}>
                            Tất cả nhân viên đã được thanh toán lương!
                        </Title>
                        <Text type="secondary">
                            Không có khoản lương nào chưa thanh toán trong tháng {period}
                        </Text>
                    </div>
                )}

                {!loading && unpaidPayrolls.length > 0 && (
                <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                        <Card 
                            style={{ 
                                textAlign: 'center',
                                borderRadius: '8px',
                                background: '#f0f8ff',
                                border: '1px solid #d6e4ff'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Tổng lương gộp</span>}
                                value={totalGross}
                                formatter={(value) => formatMoney(value)}
                                valueStyle={{ color: '#1890ff', fontSize: '18px' }}
                                prefix={<DollarOutlined style={{ color: '#1890ff' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                        <Card 
                            style={{ 
                                textAlign: 'center',
                                borderRadius: '8px',
                                background: '#f6ffed',
                                border: '1px solid #b7eb8f'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Tổng lương thực lĩnh</span>}
                                value={totalNet}
                                formatter={(value) => formatMoney(value)}
                                valueStyle={{ color: '#52c41a', fontSize: '18px' }}
                                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                        <Card 
                            style={{ 
                                textAlign: 'center',
                                borderRadius: '8px',
                                background: '#fff7e6',
                                border: '1px solid #ffd591'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Số nhân viên</span>}
                                value={unpaidPayrolls.length}
                                valueStyle={{ color: '#fa8c16', fontSize: '18px' }}
                                prefix={<UserOutlined style={{ color: '#fa8c16' }} />}
                            />
                        </Card>
                    </Col>
                </Row>
                )}

                {!loading && unpaidPayrolls.length > 0 && (
                <div style={{ flex: 1, overflow: 'hidden' }}>
                    <Tabs
                        defaultActiveKey="1"
                        size="large"
                        items={[
                            {
                                key: "1",
                                label: (
                                    <Space>
                                        <UserOutlined />
                                        Danh sách
                                    </Space>
                                ),
                                children: (
                                    <div style={{ 
                                        maxHeight: '50vh', 
                                        overflow: 'auto',
                                        border: '1px solid #f0f0f0',
                                        borderRadius: '8px'
                                    }}>
                                        <Table
                                            rowKey="id"
                                            dataSource={unpaidPayrolls}
                                            columns={columnsList}
                                            pagination={false}
                                            loading={loading}
                                            size="small"
                                            scroll={{ y: 400 }}
                                        />
                                    </div>
                                ),
                            },
                            {
                                key: "2",
                                label: (
                                    <Space>
                                        <CalculatorOutlined />
                                        Chi tiết
                                    </Space>
                                ),
                                children: (
                                    <div style={{ 
                                        maxHeight: '45vh', 
                                        overflow: 'auto',
                                        padding: '8px'
                                    }}>
                                        <Row gutter={[16, 16]}>
                                            {unpaidPayrolls.map((p) => (
                                                <Col xs={24} lg={12} key={p.id}>
                                                    <Card 
                                                        title={
                                                            <Space>
                                                                <UserOutlined style={{ color: '#1890ff' }} />
                                                                <Text strong>{p.employee?.name}</Text>
                                                            </Space>
                                                        }
                                                        style={{ 
                                                            borderRadius: '8px',
                                                            boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                                                            marginBottom: '8px'
                                                        }}
                                                        size="small"
                                                    >
                                                        <Row gutter={[8, 8]}>
                                                            <Col span={12}>
                                                                <Text type="secondary">Lương cơ bản:</Text>
                                                                <br />
                                                                <Text strong style={{ color: '#1890ff' }}>
                                                                    {formatMoney(p.baseSalary)}
                                                                </Text>
                                                            </Col>
                                                            <Col span={12}>
                                                                <Text type="secondary">Tổng lương gộp:</Text>
                                                                <br />
                                                                <Text strong style={{ color: '#52c41a' }}>
                                                                    {formatMoney(p.grossSalary)}
                                                                </Text>
                                                            </Col>
                                                            <Col span={24}>
                                                                <Divider style={{ margin: '8px 0' }} />
                                                            </Col>
                                                            <Col span={24}>
                                                                <Text type="secondary">Phụ cấp:</Text>
                                                                <br />
                                                                {p.allowances?.length > 0 ? (
                                                                    p.allowances.map((a) => (
                                                                        <div key={a.id} style={{ fontSize: '12px' }}>
                                                                            {a.name}: {formatMoney(a.amount)}
                                                                        </div>
                                                                    ))
                                                                ) : (
                                                                    <Text type="secondary">-</Text>
                                                                )}
                                                            </Col>
                                                            <Col span={24}>
                                                                <Text type="secondary">Thưởng:</Text>
                                                                <br />
                                                                {p.bonus?.length > 0 ? (
                                                                    p.bonus.map((b) => (
                                                                        <div key={b.id} style={{ fontSize: '12px' }}>
                                                                            {b.reason}: {formatMoney(b.amount)}
                                                                        </div>
                                                                    ))
                                                                ) : (
                                                                    <Text type="secondary">-</Text>
                                                                )}
                                                            </Col>
                                                            <Col span={24}>
                                                                <Text type="secondary">Kỷ luật:</Text>
                                                                <br />
                                                                {p.deductions?.length > 0 ? (
                                                                    p.deductions.map((d) => (
                                                                        <div key={d.id} style={{ fontSize: '12px' }}>
                                                                            {d.reason}: {formatMoney(d.amount)}
                                                                        </div>
                                                                    ))
                                                                ) : (
                                                                    <Text type="secondary">-</Text>
                                                                )}
                                                            </Col>
                                                            <Col span={24}>
                                                                <Divider style={{ margin: '8px 0' }} />
                                                                <div style={{ textAlign: 'center' }}>
                                                                    <Text type="secondary">Tổng lương thực lĩnh:</Text>
                                                                    <br />
                                                                    <Text strong style={{ color: '#f5222d', fontSize: '16px' }}>
                                                                        {formatMoney(p.netSalary)}
                                                                    </Text>
                                                                </div>
                                                            </Col>
                                                        </Row>
                                                    </Card>
                                                </Col>
                                            ))}
                                        </Row>
                                    </div>
                                ),
                            }
                        ]}
                    />
                </div>
                )}

                {!loading && unpaidPayrolls.length > 0 && (
                <div style={{ 
                    paddingTop: '16px',
                    borderTop: '1px solid #f0f0f0',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '8px'
                }}>
                    <Button
                        icon={<FileExcelOutlined />}
                        onClick={exportExcel}
                        style={{
                            background: '#52c41a',
                            borderColor: '#52c41a',
                            color: 'white'
                        }}
                    >
                        Xuất Excel
                    </Button>
                    <Button
                        type={hasPaidData ? "default" : "primary"}
                        icon={<CheckCircleOutlined />}
                        loading={paying}
                        onClick={handlePayAll}
                        size="large"
                        disabled={hasPaidData}
                    >
                        {hasPaidData ? "Đã thanh toán" : "Thanh toán"}
                    </Button>
                </div>
                )}
            </div>
        </Modal>
    );
};

export default PayrollModal;