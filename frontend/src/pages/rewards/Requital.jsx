import React, {useEffect, useState} from "react";
import {
    Button, 
    DatePicker, 
    Input, 
    Popconfirm, 
    Select, 
    Space, 
    Table, 
    Tag,
    Card,
    Typography,
    Statistic,
    Avatar,
    Badge,
    Tooltip,
    Row,
    Col,
    Divider
} from "antd";
import {
    DeleteOutlined, 
    EditOutlined, 
    PlusOutlined,
    UserOutlined,
    TeamOutlined,
    CalendarOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    StopOutlined,
    FilterOutlined,
    EyeOutlined,
    TrophyOutlined,
    StarOutlined,
    DollarOutlined,
    GiftOutlined,
    ExclamationCircleOutlined,
    SearchOutlined
} from "@ant-design/icons";
import axios from "axios";
import {toast} from "react-toastify";
import {useNavigate} from "react-router-dom";
import dayjs from "dayjs";
import RequitalForm from "../../components/RequitalForm.jsx";
const { Option } = Select;
const { Search } = Input;
const { Title, Text } = Typography;

const Requitals = () => {
    const [requitals, setRequitals] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedType, setSelectedType] = useState(null);
    const [filterPeriod, setFilterPeriod] = useState(null);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRequital, setEditingRequital] = useState(null);
    const [modalMode, setModalMode] = useState("add");
    const navigate = useNavigate();

    const getTypeColor = (type) => {
        return type === "REWARD" ? "green" : "red";
    };

    const getTypeText = (type) => {
        return type === "REWARD" ? "Thưởng" : "Kỷ luật";
    };

    const getTypeIcon = (type) => {
        return type === "REWARD" ? <GiftOutlined /> : <ExclamationCircleOutlined />;
    };

    const fetchData = async () => {
        try {
            setLoading(true);
            const res = await axios.get("http://localhost:8080/api/requitals");
            setRequitals(res.data || []);
        } catch (err) {
            toast.error("Không thể tải danh sách thưởng/kỷ luật");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/requitals/${id}`);
            setRequitals((prev) => prev.filter((r) => r.id !== id));
            toast.success("Xóa thành công");
        } catch {
            toast.error("Không thể xóa");
        }
    };

    const handleAdd = () => {
        setEditingRequital(null);
        setModalMode("add");
        setIsModalOpen(true);
    };

    const handleEdit = (requital) => {
        setEditingRequital(requital);
        setModalMode("edit");
        setIsModalOpen(true);
    };

    const handleView = (requital) => {
        setEditingRequital(requital);
        setModalMode("view");
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setEditingRequital(null);
        setModalMode("add");
    };

    const handleRequitalAdded = (newRequital) => {
        if (modalMode === "add") {
            setRequitals((prev) => [newRequital, ...prev]);
        } else if (modalMode === "edit") {
            setRequitals((prev) => 
                prev.map((r) => r.id === newRequital.id ? newRequital : r)
            );
        }
    };

    const handleBulkDelete = async () => {
        try{
            await axios.delete("http://localhost:8080/api/requitals/bulk-delete",{
                data: selectedRowKeys,
            })
            setRequitals((prev) => prev.filter((c) => !selectedRowKeys.includes(c.id)))
            setSelectedRowKeys([]);
            toast.success("Xóa dữ liệu thành công")
        }catch {
            toast.error("Không thể xóa")
        }
    }

    const handleSearch = async (value) => {
        try {
            if (!value || value.trim() === "") {
                const res = await axios.get("http://localhost:8080/api/requitals");
                setRequitals(res.data);
                return;
            }
            const res = await axios.get(
                `http://localhost:8080/api/requitals/search?q=${value}`
            );
            setRequitals(res.data);
        } catch {
            toast.error("Không thể tìm kiếm thưởng/kỷ luật");
        }
    };

    const filteredRequitals = requitals.filter((r) => {
        let match = true;
        if (filterPeriod) {
            const periodStr = dayjs(r.period).format("YYYY-MM");
            match = match && periodStr === filterPeriod.format("YYYY-MM");
        }
        if (selectedType) {
            match = match && r.type === selectedType;
        }

        return match;
    });

    const rowSelection = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
    };

    const columns = [
        {
            title: "Nhân viên",
            dataIndex: "employee",
            key: "employee",
            render: (emp) => {

                const name = emp?.name ? String(emp.name) : "";
                const position = emp?.position ? String(emp.position) : 
                               emp?.title ? String(emp.title) : "";
                
                return (
                    <Space>
                        <Avatar 
                            size="small" 
                            icon={<UserOutlined />}
                            style={{ backgroundColor: '#1890ff' }}
                        />
                        <div>
                            <Text strong>{name}</Text>
                        </div>
                    </Space>
                );
            },
        },
        {
            title: "Lý do",
            dataIndex: "reason",
            key: "reason",
            render: (reason) => (
                <Space>
                    <ExclamationCircleOutlined style={{ color: '#8c8c8c' }} />
                    <Text>{String(reason || "")}</Text>
                </Space>
            ),
        },
        {
            title: "Số tiền",
            dataIndex: "amount",
            key: "amount",
            render: (amount, record) => {
                const amountStr = amount != null ? amount.toLocaleString("vi-VN") + " đ" : "-";
                return (
                    <Space>
                        <DollarOutlined style={{ color: record.type === "REWARD" ? '#52c41a' : '#ff4d4f' }} />
                        <Text strong style={{ color: record.type === "REWARD" ? '#52c41a' : '#ff4d4f' }}>
                            {String(amountStr)}
                        </Text>
                    </Space>
                );
            },
        },
        {
            title: "Ngày",
            dataIndex: "date",
            key: "date",
            render: (d) => {
                const dateStr = d ? dayjs(d).format("DD/MM/YYYY") : "-";
                return (
                    <Space>
                        <CalendarOutlined style={{ color: '#1890ff' }} />
                        <Text>{String(dateStr)}</Text>
                    </Space>
                );
            },
        },
        {
            title: "Kỳ",
            dataIndex: "period",
            key: "period",
            render: (period) => (
                <Space>
                    <CalendarOutlined style={{ color: '#8c8c8c' }} />
                    <Text>{String(period || "")}</Text>
                </Space>
            ),
        },
        {
            title: "Loại",
            dataIndex: "type",
            key: "type",
            render: (type) => (
                <Tag 
                    color={getTypeColor(type)}
                    icon={getTypeIcon(type)}
                >
                    {getTypeText(type)}
                </Tag>
            ),
        },
        {
            title: "Hành động",
            key: "actions",
            fixed: "right",
            width: 120,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            type="default"
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleView(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(record)}
                        />
                    </Tooltip>
                    <Tooltip title="Xóa">
                        <Popconfirm
                            title="Bạn có chắc muốn xóa?"
                            onConfirm={() => handleDelete(record.id)}
                            okText="Xóa"
                            cancelText="Hủy"
                        >
                            <Button danger size="small" icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            ),
        },
    ];

    const totalRequitals = filteredRequitals.length;
    const rewardCount = filteredRequitals.filter(r => r.type === 'REWARD').length;
    const disciplineCount = filteredRequitals.filter(r => r.type === 'DISCIPLINE').length;
    const totalRewardAmount = filteredRequitals
        .filter(r => r.type === 'REWARD')
        .reduce((sum, r) => sum + (r.amount || 0), 0);
    const totalDisciplineAmount = filteredRequitals
        .filter(r => r.type === 'DISCIPLINE')
        .reduce((sum, r) => sum + (r.amount || 0), 0);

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

                <Card 
                    style={{ 
                        borderRadius: '12px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    {/* Header Section */}
                    <div style={{ marginBottom: '24px' }}>
                        <div style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            marginBottom: '20px'
                        }}>
                            <div>
                                <Title level={3} style={{ margin: 0, color: '#1f2937' }}>
                                    <TrophyOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                    Danh sách thưởng/kỷ luật
                                </Title>
                                <Text type="secondary">
                                    Quản lý và theo dõi thưởng, kỷ luật nhân viên
                                </Text>
                            </div>
                            <Button 
                                icon={<PlusOutlined />} 
                                onClick={handleAdd}
                                size="large"
                            >
                                Thêm mới thưởng kỷ luật
                            </Button>
                        </div>

                        {/* Statistics Cards */}
                        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Tổng số"
                                        value={totalRequitals}
                                        prefix={<TrophyOutlined style={{ color: '#1890ff' }} />}
                                        valueStyle={{ color: '#1890ff' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Thưởng"
                                        value={rewardCount}
                                        prefix={<GiftOutlined style={{ color: '#52c41a' }} />}
                                        valueStyle={{ color: '#52c41a' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Kỷ luật"
                                        value={disciplineCount}
                                        prefix={<ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
                                        valueStyle={{ color: '#ff4d4f' }}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card style={{ textAlign: 'center', borderRadius: '8px' }}>
                                    <Statistic
                                        title="Tổng thưởng"
                                        value={totalRewardAmount}
                                        prefix={<DollarOutlined style={{ color: '#52c41a' }} />}
                                        valueStyle={{ color: '#52c41a' }}
                                        formatter={(value) => `${value.toLocaleString('vi-VN')} đ`}
                                    />
                                </Card>
                            </Col>
                        </Row>

                        {/* Filters */}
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
                                        <Text strong>Loại:</Text>
                                        <Select
                                            allowClear
                                            placeholder="Chọn loại"
                                            style={{ width: '100%' }}
                                            onChange={setSelectedType}
                                        >
                                            <Option value="REWARD">Thưởng</Option>
                                            <Option value="DISCIPLINE">Kỷ luật</Option>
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

                        {/* Bulk Actions */}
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
                                            Đã chọn {selectedRowKeys.length} thưởng/kỷ luật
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

                        {/* Table */}
                        <Table
                            rowSelection={rowSelection}
                            rowKey="id"
                            columns={columns}
                            dataSource={filteredRequitals}
                            loading={loading}
                            bordered
                            pagination={{
                                pageSize: 10,
                                showSizeChanger: true,
                                showQuickJumper: true,
                                showTotal: (total, range) => 
                                    `${range[0]}-${range[1]} của ${total} thưởng/kỷ luật`,
                                pageSizeOptions: ['5', '10', '20', '50'],
                                size: 'default'
                            }}
                            style={{ borderRadius: '8px' }}
                            scroll={{ x: 1200 }}
                        />
                    </div>
                </Card>
            </div>
            
            {/* Requital Modal */}
            <RequitalForm
                open={isModalOpen}
                onClose={handleModalClose}
                onAdded={handleRequitalAdded}
                requital={editingRequital}
                mode={modalMode}
                onModeChange={setModalMode}
            />
        </div>
    );
};

export default Requitals;