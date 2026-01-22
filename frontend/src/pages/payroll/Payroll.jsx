import { 
    Tabs,
    Table,
    Button,
    Modal,
    Form,
    Input,
    DatePicker,
    Space,
    Popconfirm, 
    Select,
    Card,
    Typography,
    Statistic,
    Avatar,
    Tag,
    Badge,
    Tooltip,
    Row,
    Col
} from "antd";
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    CalculatorOutlined,
    FileExcelOutlined, 
    SearchOutlined,
    DollarOutlined,
    UserOutlined,
    CalendarOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    StopOutlined,
    FilterOutlined,
    EyeOutlined,
    TeamOutlined,
    BankOutlined
} from "@ant-design/icons";

import React, { useEffect, useState } from "react";

import axios from "axios";
import dayjs from "dayjs";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import PayrollModal from "../../components/PayrollModal.jsx";
import AllowanceForm from "../../components/AllowanceForm.jsx";
const { Search } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

const Payroll = () => {
    const [payroll, setPayroll] = useState([]);
    const [allowances, setAllowances] = useState([]);
    const [payrollLoading, setPayrollLoading] = useState(true);
    const [allowanceLoading, setAllowanceLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form] = Form.useForm();

    const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);
    const [filterPeriod, setFilterPeriod] = useState(null);
    const [filterPaid, setFilterPaid] = useState(null);
    const [selectedAllowanceRowKeys, setSelectedAllowanceRowKeys] = useState([]);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const navigate = useNavigate();

    const getStatusColor = (paidAt) => {
        return paidAt ? "success" : "warning";
    };

    const getStatusText = (paidAt) => {
        return paidAt ? "Đã thanh toán" : "Chưa thanh toán";
    };

    const getStatusIcon = (paidAt) => {
        return paidAt ? <CheckCircleOutlined /> : <ClockCircleOutlined />;
    };

    const fetchPayrolls = async () => {
        try {
            setPayrollLoading(true)
            const res = await axios.get("http://localhost:8080/api/payrolls");
            setPayroll(res.data || []);
        } catch {
            toast.error("Không thể tải bảng lương");
        } finally {
            setPayrollLoading(false);
        }
    };

    const fetchAllowances = async () => {
        try {
            setAllowanceLoading(true);
            const res = await axios.get("http://localhost:8080/api/allowances");
            setAllowances(res.data || []);
        } catch {
            toast.error("Không thể tải danh sách trợ cấp");
        } finally {
            setAllowanceLoading(false);
        }
    };

    useEffect(() => {
        fetchPayrolls();
        fetchAllowances();
    }, []);

    useEffect(() => {
        if (editing && isModalOpen) {
            form.setFieldsValue({
                ...editing,
                effectiveFrom: editing.effectiveFrom
                    ? dayjs(editing.effectiveFrom)
                    : null,
                effectiveTo: editing.effectiveTo
                    ? dayjs(editing.effectiveTo)
                    : null,
            });
        }
    }, [editing, isModalOpen, form]);

    const allowanceSave = async () => {
        try {
            const values = await form.validateFields();
            const payload = {
                ...values,
                amount: Number(values.amount), // Convert string to number
                effectiveFrom: values.effectiveFrom
                    ? values.effectiveFrom.format("YYYY-MM-DD")
                    : null,
                effectiveTo: values.effectiveTo
                    ? values.effectiveTo.format("YYYY-MM-DD")
                    : null,
            };

            if (editing) {
                await axios.put(
                    `http://localhost:8080/api/allowances/${editing.id}`,
                    payload
                );
                toast.success("Cập nhật trợ cấp thành công");
            } else {
                await axios.post("http://localhost:8080/api/allowances", payload);
                toast.success("Thêm trợ cấp thành công");
            }
            setIsModalOpen(false);
            setEditing(null);
            form.resetFields();
            fetchAllowances();
        } catch (error) {
            console.error("Lỗi khi lưu trợ cấp:", error);
            toast.error("Lưu trợ cấp thất bại");
        }
    };

    const allowanceDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/allowances/${id}`);
            toast.success("Xóa thành công");
            await fetchAllowances();
        } catch {
            toast.error("Không thể xóa");
        }
    };

    const allowanceBulkDelete = async () => {
        try {
            await axios.delete("http://localhost:8080/api/allowances/bulk-delete", {
                data: selectedAllowanceRowKeys,
            });
            setAllowances((prev) =>
                prev.filter((a) => !selectedAllowanceRowKeys.includes(a.id))
            );
            setSelectedAllowanceRowKeys([]);
            toast.success("Xóa trợ cấp thành công");
        } catch {
            toast.error("Không thể xóa trợ cấp");
        }
    };

    const payrollAdd = () => {
        navigate("/tao-khoan-luong")
    }

    const payrollDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/payrolls/${id}`);
            setPayroll((prev) => prev.filter((p) => p.id !== id));
            toast.success("Xóa bảng lương thành công");
        } catch {
            toast.error("Không thể xóa bảng lương");
        }
    };

    const handleBulkDelete = async () => {
        try {
            await axios.delete("http://localhost:8080/api/payrolls/bulk-delete", {
                data: selectedRowKeys,
            });
            setPayroll((prev) => prev.filter((p) => !selectedRowKeys.includes(p.id)));
            setSelectedRowKeys([]);
            toast.success("Xóa bảng lương thành công");
        } catch {
            toast.error("Không thể xóa bảng lương");
        }
    };
    const filteredPayrolls = payroll.filter((p) => {
        let match = true;
        if (filterPeriod) {
            const periodStr = dayjs(p.period).format("YYYY-MM");
            match = match && periodStr === filterPeriod.format("YYYY-MM");
        }
        if (filterPaid !== null) {
            match =
                match &&
                (filterPaid === "paid" ? !!p.paidAt : filterPaid === "unpaid" ? !p.paidAt : true);
        }
        return match;
    });

    const handleSearch = async (value) => {
        try {
            if (!value || value.trim() === "") {
                const res = await axios.get("http://localhost:8080/api/payrolls");
                setPayroll(res.data);
                return;
            }
            const res = await axios.get(
                `http://localhost:8080/api/payrolls/search?q=${value}`
            );
            setPayroll(res.data);
        } catch {
            toast.error("Không thể tìm kiếm lương");
        }
    }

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

    const allowanceRowSelection = {
        selectedRowKeys: selectedAllowanceRowKeys,
        onChange: setSelectedAllowanceRowKeys,
    };

    const payrollRowSelection = {
        selectedRowKeys,
        onChange: setSelectedRowKeys,
    };

    const payrollColumns = [
        {
            title: "Nhân viên",
            dataIndex: "employee",
            key: "employee",
            width: 180,
            render: (emp) => (
                <Space>
                    <Avatar 
                        size="small" 
                        icon={<UserOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                    />
                    <Text strong>{emp?.name || ""}</Text>
                </Space>
            ),
        },
        { 
            title: "Đợt", 
            dataIndex: "period", 
            key: "period",
            width: 120,
            render: (period) => (
                <Space>
                    <CalendarOutlined style={{ color: '#1890ff' }} />
                    <Text>{period}</Text>
                </Space>
            ),
        },
        {
            title: "Lương gốc",
            dataIndex: "baseSalary",
            key: "baseSalary",
            width: 150,
            render: (v) => (
                <div style={{ whiteSpace: 'nowrap' }}>
                    <DollarOutlined style={{ color: '#52c41a', marginRight: '4px' }} />
                    <Text strong style={{ color: '#52c41a' }}>
                        {v != null ? v.toLocaleString("vi-VN") + " đ" : "-"}
                    </Text>
                </div>
            ),
        },
        {
            title: "Cộng thêm",
            key: "extra",
            width: 150,
            render: (_, record) => {
                const bonus =
                    record.bonus?.reduce((sum, b) => sum + (b.amount || 0), 0) || 0;
                const allowance =
                    record.allowances?.reduce((sum, a) => sum + (a.amount || 0), 0) || 0;
                return (
                    <div style={{ whiteSpace: 'nowrap' }}>
                        <DollarOutlined style={{ color: '#1890ff', marginRight: '4px' }} />
                        <Text>{((bonus + allowance).toLocaleString("vi-VN")) + " đ"}</Text>
                    </div>
                );
            },
        },
        {
            title: "Khấu trừ",
            key: "deduct",
            width: 150,
            render: (_, record) => {
                const deduct =
                    record.deductions?.reduce((sum, d) => sum + (d.amount || 0), 0) || 0;
                return (
                    <div style={{ whiteSpace: 'nowrap' }}>
                        <DollarOutlined style={{ color: '#ff4d4f', marginRight: '4px' }} />
                        <Text style={{ color: '#ff4d4f' }}>
                            {deduct.toLocaleString("vi-VN") + " đ"}
                        </Text>
                    </div>
                );
            },
        },
        {
            title: "Thực lĩnh",
            dataIndex: "netSalary",
            key: "netSalary",
            width: 150,
            render: (v) => (
                <div style={{ whiteSpace: 'nowrap' }}>
                    <DollarOutlined style={{ color: '#52c41a', marginRight: '4px' }} />
                    <Text strong style={{ color: '#52c41a', fontSize: '16px' }}>
                        {v != null ? v.toLocaleString("vi-VN") + " đ" : "-"}
                    </Text>
                </div>
            ),
        },
        {
            title: "Ngày thanh toán",
            dataIndex: "paidAt",
            key: "paidAt",
            width: 150,
            render: (d) => (
                <div style={{ whiteSpace: 'nowrap' }}>
                    <CalendarOutlined style={{ color: '#8c8c8c', marginRight: '4px' }} />
                    <Text>{d ? dayjs(d).format("DD/MM/YYYY") : "Chưa thanh toán"}</Text>
                </div>
            ),
        },
        {
            title: "Hành động",
            key: "actions",
            fixed: 'right',
            width: 120,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => navigate(`/sua-khoan-luong/${record.id}`)}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Popconfirm
                            title="Bạn có chắc muốn xóa?"
                            onConfirm={() => payrollDelete(record.id)}
                            okText="Xóa"
                            cancelText="Hủy"
                        >
                            <Button size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            ),
        },
    ];

    const allowanceColumns = [
        { 
            title: "Tên trợ cấp", 
            dataIndex: "name", 
            key: "name",
            render: (name) => (
                <Space>
                    <Avatar 
                        size="small" 
                        icon={<BankOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                    />
                    <Text strong>{name}</Text>
                </Space>
            ),
        },
        {
            title: "Số tiền",
            dataIndex: "amount",
            key: "amount",
            render: (a) => (
                <Space>
                    <DollarOutlined style={{ color: '#52c41a' }} />
                    <Text strong style={{ color: '#52c41a' }}>
                        {a != null ? a.toLocaleString("vi-VN") + " đ" : "-"}
                    </Text>
                </Space>
            ),
        },
        {
            title: "Hiệu lực từ",
            dataIndex: "effectiveFrom",
            key: "effectiveFrom",
            render: (d) => (
                <Space>
                    <CalendarOutlined style={{ color: '#1890ff' }} />
                    <Text>{d ? dayjs(d).format("DD/MM/YYYY") : "-"}</Text>
                </Space>
            ),
        },
        {
            title: "Đến",
            dataIndex: "effectiveTo",
            key: "effectiveTo",
            render: (d) => (
                <Space>
                    <CalendarOutlined style={{ color: '#8c8c8c' }} />
                    <Text>{d ? dayjs(d).format("DD/MM/YYYY") : "-"}</Text>
                </Space>
            ),
        },
        {
            title: "Hành động",
            key: "actions",
            fixed: 'right',
            width: 120,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => {
                                setEditing(record);
                                setIsModalOpen(true);
                            }}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Popconfirm
                            title="Bạn có chắc muốn xóa?"
                            onConfirm={() => allowanceDelete(record.id)}
                            okText="Xóa"
                            cancelText="Hủy"
                        >
                            <Button size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            ),
        },
    ];

    const totalPayrolls = filteredPayrolls.length;
    const paidPayrolls = filteredPayrolls.filter(p => p.paidAt).length;
    const unpaidPayrolls = filteredPayrolls.filter(p => !p.paidAt).length;
    const totalNetSalary = filteredPayrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
    const totalAllowances = allowances.length;
    const totalAllowanceAmount = allowances.reduce((sum, a) => sum + (a.amount || 0), 0);

    return (
        <div style={{ 
            background: '#f5f7fa', 
            minHeight: '100vh', 
            padding: '24px',
            maxWidth: '100vw',
            overflowX: 'hidden'
        }}>
            <div style={{ 
                maxWidth: '1400px', 
                margin: '0 auto',
                width: '100%',
                padding: '0 8px'
            }}>
                {}
                <div style={{ marginBottom: '24px' }}>
                    <Title level={2} style={{ margin: 0, color: '#1f2937' }}>
                        <DollarOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
                        Quản lý Lương và Trợ cấp
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px' }}>
                        Quản lý bảng lương và các khoản trợ cấp của nhân viên
                    </Text>
                </div>

                <Tabs
                    defaultActiveKey="payrollList"
                    size="large"
                    tabBarStyle={{
                        backgroundColor: '#ffffff',
                        borderRadius: '8px 8px 0 0',
                        padding: '0 16px',
                        margin: 0
                    }}
                    style={{
                        backgroundColor: '#ffffff',
                        borderRadius: '8px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}
                    items={[
                        {
                            key: "payrollList",
                            label: (
                                <Space>
                                    <DollarOutlined />
                                    Danh sách bảng lương
                                </Space>
                            ),
                            children: (
                                <Card 
                                    style={{ 
                                        borderRadius: '12px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                        border: '1px solid #e8e8e8'
                                    }}
                                >
                                    {}
                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center',
                                            marginBottom: '20px'
                                        }}>
                                            <div>
                                                <Title level={3} style={{ margin: 0, color: '#1f2937' }}>
                                                    <TeamOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                                    Danh sách bảng lương
                                                </Title>
                                                <Text type="secondary">
                                                    Quản lý và theo dõi bảng lương nhân viên
                                                </Text>
                                            </div>
                                            <Space>
                                                <Button 
                                                    icon={<PlusOutlined />} 
                                                    onClick={payrollAdd}
                                                    size="large"
                                                >
                                                    Thêm khoản lương
                                                </Button>
                                                <Button
                                                    type="default"
                                                    icon={<CalculatorOutlined />}
                                                    onClick={() => setIsPayrollModalOpen(true)}
                                                    size="large"
                                                >
                                                    Tính lương tháng này
                                                </Button>
                                            </Space>
                                        </div>

                                        {}
                                        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                                            <Col xs={24} sm={8} md={8}>
                                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                                    <Statistic
                                                        title="Tổng bảng lương"
                                                        value={totalPayrolls}
                                                        prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
                                                        valueStyle={{ color: '#1890ff' }}
                                                    />
                                                </Card>
                                            </Col>
                                            <Col xs={24} sm={8} md={8}>
                                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                                    <Statistic
                                                        title="Đã thanh toán"
                                                        value={paidPayrolls}
                                                        prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                                                        valueStyle={{ color: '#52c41a' }}
                                                    />
                                                </Card>
                                            </Col>
                                            <Col xs={24} sm={8} md={8}>
                                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                                    <Statistic
                                                        title="Chưa thanh toán"
                                                        value={unpaidPayrolls}
                                                        prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
                                                        valueStyle={{ color: '#faad14' }}
                                                    />
                                                </Card>
                                            </Col>
                                        </Row>

                                        {}
                                        <Card style={{ marginBottom: '20px', borderRadius: '8px' }}>
                                            <Row gutter={[16, 16]}>
                                                <Col xs={24} sm={8} md={8}>
                                                    <Space direction="vertical" style={{ width: '100%' }}>
                                                        <Text strong>Lọc theo tháng:</Text>
                                                        <DatePicker
                                                            picker="month"
                                                            format="YYYY-MM"
                                                            placeholder="Chọn tháng"
                                                            allowClear
                                                            onChange={(val) => setFilterPeriod(val)}
                                                            style={{ width: '100%' }}
                                                        />
                                                    </Space>
                                                </Col>
                                                <Col xs={24} sm={8} md={8}>
                                                    <Space direction="vertical" style={{ width: '100%' }}>
                                                        <Text strong>Trạng thái thanh toán:</Text>
                                                        <Select
                                                            placeholder="Chọn trạng thái"
                                                            allowClear
                                                            onChange={(val) => setFilterPaid(val)}
                                                            style={{ width: '100%' }}
                                                        >
                                                            <Select.Option value="paid">Đã thanh toán</Select.Option>
                                                            <Select.Option value="unpaid">Chưa thanh toán</Select.Option>
                                                        </Select>
                                                    </Space>
                                                </Col>
                                                <Col xs={24} sm={8} md={8}>
                                                    <Space direction="vertical" style={{ width: '100%' }}>
                                                        <Text strong>Tìm kiếm nhân viên:</Text>
                                                        <Search
                                                            placeholder="Nhập tên nhân viên"
                                                            allowClear
                                                            enterButton={<SearchOutlined />}
                                                            onSearch={handleSearch}
                                                            style={{ width: '100%' }}
                                                        />
                                                    </Space>
                                                </Col>
                                            </Row>
                                        </Card>

                                        {}
                                        <div style={{ marginBottom: '20px' }}>
                                            <Space>
                                                <Button
                                                    type="default"
                                                    icon={<FileExcelOutlined />}
                                                    onClick={() => exportExcel(filteredPayrolls)}
                                                    size="large"
                                                >
                                                    Xuất tất cả
                                                </Button>
                                                <Button
                                                    type="default"
                                                    icon={<FileExcelOutlined />}
                                                    onClick={() => {
                                                        if (filterPeriod) {
                                                            exportExcel(
                                                                filteredPayrolls.filter(
                                                                    (p) => p.period === filterPeriod.format("YYYY-MM")
                                                                ),
                                                                filterPeriod.format("YYYY-MM")
                                                            );
                                                        } else {
                                                            toast.warning("Vui lòng lọc theo kỳ bạn muốn xuất");
                                                        }
                                                    }}
                                                    size="large"
                                                >
                                                    Xuất theo kỳ
                                                </Button>
                                            </Space>
                                        </div>

                                        {}
                                        {selectedRowKeys.length > 0 && (
                                            <Card 
                                                style={{ 
                                                    marginBottom: '16px',
                                                    border: '1px solid #ff4d4f',
                                                    backgroundColor: '#fff2f0'
                                                }}
                                            >
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                                        <Badge count={selectedRowKeys.length} style={{ marginRight: '12px', backgroundColor: '#ff4d4f' }} />
                                                        <Text strong style={{ color: '#ff4d4f' }}>
                                                            Đã chọn {selectedRowKeys.length} bảng lương
                                                        </Text>
                                                    </div>
                                                    <Button
                                                        danger
                                                        icon={<DeleteOutlined />}
                                                        onClick={handleBulkDelete}
                                                        size="large"
                                                    >
                                                        Xóa tất cả đã chọn
                                                    </Button>
                                                </div>
                                            </Card>
                                        )}

                                        {}
                                        <Table
                                            rowSelection={payrollRowSelection}
                                            rowKey="id"
                                            columns={payrollColumns}
                                            dataSource={filteredPayrolls}
                                            loading={payrollLoading}
                                            pagination={{
                                                pageSize: 10,
                                                showQuickJumper: true,
                                                showTotal: (total, range) => 
                                                    `${range[0]}-${range[1]} của ${total} bảng lương`,
                                                pageSizeOptions: ['5', '10', '20', '50'],
                                                showSizeChanger: true,
                                                size: 'default'
                                            }}
                                            bordered
                                            style={{ borderRadius: '8px' }}
                                            scroll={{ x: 1200 }}
                                        />
                                    </div>
                                </Card>
                            ),
                        },
                        {
                            key: "allowance",
                            label: (
                                <Space>
                                    <BankOutlined />
                                    Trợ cấp
                                </Space>
                            ),
                            children: (
                                <Card 
                                    style={{ 
                                        borderRadius: '12px',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                        border: '1px solid #e8e8e8'
                                    }}
                                >
                                    {}
                                    <div style={{ marginBottom: '24px' }}>
                                        <div style={{ 
                                            display: 'flex', 
                                            justifyContent: 'space-between', 
                                            alignItems: 'center',
                                            marginBottom: '20px'
                                        }}>
                                            <div>
                                                <Title level={3} style={{ margin: 0, color: '#1f2937' }}>
                                                    <BankOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                                    Danh sách trợ cấp
                                                </Title>
                                                <Text type="secondary">
                                                    Quản lý các khoản trợ cấp cho nhân viên
                                                </Text>
                                            </div>
                                            <Button
                                                icon={<PlusOutlined />}
                                                onClick={() => {
                                                    setEditing(null);
                                                    form.resetFields();
                                                    setIsModalOpen(true);
                                                }}
                                                size="large"
                                            >
                                                Thêm trợ cấp
                                            </Button>
                                        </div>

                                        {}
                                        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                                            <Col xs={24} sm={12} md={12}>
                                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                                    <Statistic
                                                        title="Tổng số trợ cấp"
                                                        value={totalAllowances}
                                                        prefix={<BankOutlined style={{ color: '#1890ff' }} />}
                                                        valueStyle={{ color: '#1890ff' }}
                                                    />
                                                </Card>
                                            </Col>
                                            <Col xs={24} sm={12} md={12}>
                                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                                    <Statistic
                                                        title="Tổng giá trị trợ cấp"
                                                        value={totalAllowanceAmount}
                                                        prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                                                        valueStyle={{ color: '#52c41a' }}
                                                        formatter={(value) => `${value.toLocaleString('vi-VN')} đ`}
                                                    />
                                                </Card>
                                            </Col>
                                        </Row>

                                        {}
                                        <div style={{ marginBottom: '20px' }}>
                                            <Button
                                                danger
                                                disabled={selectedAllowanceRowKeys.length === 0}
                                                onClick={allowanceBulkDelete}
                                                size="large"
                                            >
                                                Xóa đã chọn ({selectedAllowanceRowKeys.length})
                                            </Button>
                                        </div>

                                        {}
                                        <Table
                                            rowSelection={allowanceRowSelection}
                                            rowKey="id"
                                            columns={allowanceColumns}
                                            dataSource={allowances}
                                            loading={allowanceLoading}
                                            bordered
                                            pagination={{
                                                pageSize: 10,
                                                showQuickJumper: true,
                                                showTotal: (total, range) => 
                                                    `${range[0]}-${range[1]} của ${total} trợ cấp`,
                                                pageSizeOptions: ['5', '10', '20', '50'],
                                                showSizeChanger: true,
                                                size: 'default'
                                            }}
                                            style={{ borderRadius: '8px' }}
                                            scroll={{ x: 800 }}
                                        />

                                        <Modal
                                            title={editing ? "Sửa trợ cấp" : "Thêm trợ cấp"}
                                            open={isModalOpen}
                                            onCancel={() => {
                                                setIsModalOpen(false);
                                                setEditing(null);
                                                form.resetFields();
                                            }}
                                            onOk={allowanceSave}
                                            okText="Lưu"
                                            cancelText="Hủy"
                                            width={600}
                                        >
                                            <AllowanceForm form={form} editing={editing} />
                                        </Modal>
                                    </div>
                                </Card>
                            ),
                        },
                    ]}
                />
                <PayrollModal
                    open={isPayrollModalOpen}
                    onClose={(shouldReload) => {
                        setIsPayrollModalOpen(false);
                        if (shouldReload) {
                            fetchPayrolls();
                        }
                    }}
                    period={dayjs().format("YYYY-MM")}
                />
            </div>
        </div>
    );
};

export default Payroll;