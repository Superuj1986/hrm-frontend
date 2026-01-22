import React, {useEffect, useState} from "react";
import {
    Button, 
    Card, 
    Col, 
    Input, 
    Popconfirm, 
    Row, 
    Select, 
    Space, 
    Table, 
    Tag,
    Typography,
    Statistic,
    Avatar,
    Badge,
    Tooltip
} from "antd";
import {
    DeleteOutlined, 
    EditOutlined, 
    FileTextOutlined, 
    PlusOutlined, 
    SearchOutlined,
    UserOutlined,
    DollarOutlined,
    CalendarOutlined,
    CheckCircleOutlined,
    ClockCircleOutlined,
    StopOutlined,
    FilterOutlined,
    EyeOutlined
} from "@ant-design/icons";
import axios from "axios";
import {toast} from "react-toastify";
import {useNavigate} from "react-router-dom";
import ContractPage from "../../components/ContractPage.jsx";
import { useNotification } from '../../context/NotificationContext';
const { Option } = Select;
const { Search } = Input;
const { Title, Text } = Typography;

const Contracts = () => {
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState("add");
    const [selectedContract, setSelectedContract] = useState(null);
    const { triggerRefresh } = useNotification();

    const navigate = useNavigate();

    const fetchContracts = async () => {
        try {
            setLoading(true);
            const contractRes = await axios.get("http://localhost:8080/api/contracts");
            setContracts(contractRes.data || []);
        } catch (error) {
            console.log(error);
            toast.error("Không thể tải danh sách hợp đồng");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchContracts();
    }, []);

    const handleAdd = () => {
        setSelectedContract(null);
        setModalMode("add");
        setIsModalOpen(true);
    };

    const handleEdit = (id) => {
        const contract = contracts.find(c => c.id === id);
        setSelectedContract(contract);
        setModalMode("edit");
        setIsModalOpen(true);
    };

    const handleView = (id) => {
        const contract = contracts.find(c => c.id === id);
        setSelectedContract(contract);
        setModalMode("view");
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/contracts/${id}`);
            setContracts((prev) => prev.filter((c) => c.id !== id));
            triggerRefresh(); // Refresh notification bell
            toast.success("Xóa hợp đồng thành công");
        } catch {
            toast.error("Không thể xóa hợp đồng");
        }
    };

    const handleBulkDelete = async () => {
        try {
            await axios.delete("http://localhost:8080/api/contracts/bulk-delete", {
                data: selectedRowKeys,
            });
            setContracts((prev) =>
                prev.filter((c) => !selectedRowKeys.includes(c.id))
            );
            setSelectedRowKeys([]);
            triggerRefresh(); // Refresh notification bell
            toast.success("Xóa hợp đồng thành công");
        } catch {
            toast.error("Không thể xóa hợp đồng");
        }
    };

    const handleSearch = async (value) => {
        try {
            if (!value || value.trim() === "") {
                const res = await axios.get("http://localhost:8080/api/contracts");
                setContracts(res.data);
                return;
            }
            const res = await axios.get(
                `http://localhost:8080/api/contracts/search?q=${value}`
            );
            setContracts(res.data);
        } catch {
            toast.error("Không thể tìm kiếm hợp đồng");
        }
    };

    const filteredContracts = contracts.filter((c) => {
        return selectedStatus ? c.status === selectedStatus : true;
    });

    const totalContract = filteredContracts.length;
    const internContract = filteredContracts.filter((c) => c.contractType === "INTERNSHIP").length;
    const fulltimeContract = filteredContracts.filter((c) => c.contractType === "FULL_TIME").length;
    const activeContract = filteredContracts.filter((c) => c.status === "ACTIVE").length;
    const inactiveContract = filteredContracts.filter((c) => c.status === "INACTIVE").length;

    const rowSelection = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
    };

    const getContractTypeColor = (type) => {
        switch (type) {
            case 'FULL_TIME':
                return 'green';
            case 'PART_TIME':
                return 'blue';
            case 'INTERNSHIP':
                return 'orange';
            case 'FREELANCE':
                return 'purple';
            default:
                return 'default';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'ACTIVE':
                return 'green';
            case 'EXPIRED':
                return 'volcano';
            case 'TERMINATED':
                return 'red';
            default:
                return 'default';
        }
    };

    const columns = [
        { 
            title: "Hợp đồng", 
            key: "contract",
            width: 200,
            render: (_, record) => (
                <Space>
                    <Avatar 
                        size={40} 
                        icon={<FileTextOutlined />}
                        style={{ background: '#1890ff' }}
                    />
                    <div>
                        <Text strong>{record.name}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {record.employee?.name || "Chưa có nhân viên"}
                        </Text>
                    </div>
                </Space>
            )
        },
        {
            title: "Nhân viên",
            dataIndex: "employee",
            key: "employee",
            width: 150,
            render: (emp) => (
                <Space>
                    <UserOutlined style={{ color: '#8c8c8c' }} />
                    <Text>{emp?.name || "-"}</Text>
                </Space>
            ),
        },
        {
            title: "Loại hợp đồng",
            dataIndex: "contractType",
            key: "contractType",
            width: 150,
            render: (value) => {
                const typeMap = {
                    FULL_TIME: "Toàn thời gian",
                    PART_TIME: "Bán thời gian",
                    INTERNSHIP: "Thực tập",
                    FREELANCE: "Tự do"
                }
                return (
                    <Tag color={getContractTypeColor(value)}>
                        {typeMap[value] || value}
                    </Tag>
                );
            }
        },
        {
            title: "Lương",
            dataIndex: "salary",
            key: "salary",
            width: 150,
            render: (salary) => (
                <Space>
                    <DollarOutlined style={{ color: '#52c41a' }} />
                    <Text style={{ color: '#52c41a', fontWeight: 'bold' }}>
                        {salary ? salary.toLocaleString("vi-VN") + " đ" : "-"}
                    </Text>
                </Space>
            ),
        },
        {
            title: "Ngày bắt đầu",
            dataIndex: "startDate",
            key: "startDate",
            width: 120,
            render: (d) => (
                <Space>
                    <CalendarOutlined style={{ color: '#8c8c8c' }} />
                    <Text>{d ? new Date(d).toLocaleDateString("vi-VN") : "-"}</Text>
                </Space>
            ),
        },
        {
            title: "Ngày kết thúc",
            dataIndex: "endDate",
            key: "endDate",
            width: 120,
            render: (d) => (
                <Space>
                    <CalendarOutlined style={{ color: '#8c8c8c' }} />
                    <Text>{d ? new Date(d).toLocaleDateString("vi-VN") : "-"}</Text>
                </Space>
            ),
        },
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            width: 120,
            render: (status) => {
                const statusMap = {
                    ACTIVE: { label: "Hiệu lực", color: "green", icon: <CheckCircleOutlined /> },
                    EXPIRED: { label: "Hết hạn", color: "volcano", icon: <ClockCircleOutlined /> },
                    TERMINATED: { label: "Đã chấm dứt", color: "red", icon: <StopOutlined /> }
                };

                const { label, color, icon } = statusMap[status] || { label: status, color: "default", icon: null };
                return (
                    <Tag color={color} icon={icon}>
                        {label}
                    </Tag>
                );
            }
        },
        {
            title: "Ghi chú",
            dataIndex: "notes",
            key: "notes",
            width: 200,
            render: (notes) => <Text>{notes || "-"}</Text>
        },
        {
            title: "Hành động",
            key: "actions",
            fixed: "right",
            width: 150,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => handleView(record.id)}
                        />
                    </Tooltip>
                    <Tooltip title="Sửa hợp đồng">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => handleEdit(record.id)}
                        />
                    </Tooltip>
                    <Popconfirm
                        title="Bạn có chắc muốn xóa?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Tooltip title="Xóa hợp đồng">
                            <Button danger size="small" icon={<DeleteOutlined />} />
                        </Tooltip>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div style={{ 
            background: '#f5f7fa', 
            minHeight: '100vh',
            padding: '20px',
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
                <Card 
                    style={{ 
                        marginBottom: '24px',
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        background: '#ffffff',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <div>
                            <Title level={1} style={{ margin: 0, color: '#1a202c' }}>
                                📄 Danh sách hợp đồng
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                Quản lý hợp đồng lao động trong hệ thống
                            </Text>
                        </div>
                        <Button 
                            size="large"
                            icon={<PlusOutlined />} 
                            onClick={handleAdd}
                            style={{ 
                                borderRadius: '8px',
                                height: '40px',
                                paddingLeft: '20px',
                                paddingRight: '20px'
                            }}
                        >
                            Thêm hợp đồng
                        </Button>
                    </div>

                    {}
                    <Card 
                        style={{ 
                            background: '#fafafa',
                            border: '1px solid #e8e8e8',
                            borderRadius: '8px'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                            <FilterOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                            <Text strong>Bộ lọc và tìm kiếm</Text>
                        </div>
                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={8}>
                                <Select
                                    allowClear
                                    placeholder="Lọc theo trạng thái"
                                    style={{ width: '100%' }}
                                    onChange={setSelectedStatus}
                                    suffixIcon={<CheckCircleOutlined />}
                                >
                                    <Option value="ACTIVE">Hoạt động</Option>
                                    <Option value="EXPIRED">Hết hạn</Option>
                                    <Option value="TERMINATED">Đã chấm dứt</Option>
                                </Select>
                            </Col>
                            <Col xs={24} sm={12} md={16}>
                                <Search
                                    placeholder="Tìm kiếm hợp đồng"
                                    allowClear
                                    enterButton={<SearchOutlined />}
                                    onSearch={handleSearch}
                                    style={{ width: '100%' }}
                                />
                            </Col>
                        </Row>
                    </Card>
                </Card>

                {}
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} sm={12} md={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Tổng hợp đồng</span>}
                                value={totalContract}
                                valueStyle={{ color: '#1890ff' }}
                                prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Toàn thời gian</span>}
                                value={fulltimeContract}
                                valueStyle={{ color: '#52c41a' }}
                                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Thực tập</span>}
                                value={internContract}
                                valueStyle={{ color: '#fa8c16' }}
                                prefix={<ClockCircleOutlined style={{ color: '#fa8c16' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Hiệu lực</span>}
                                value={activeContract}
                                valueStyle={{ color: '#52c41a' }}
                                prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                            />
                        </Card>
                    </Col>
                </Row>

                {}
                {selectedRowKeys.length > 0 && (
                    <Card 
                        style={{ 
                            marginBottom: '16px',
                            borderRadius: '8px',
                            background: '#fff2f0',
                            border: '1px solid #ffccc7'
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <Badge count={selectedRowKeys.length} style={{ marginRight: '12px' }} />
                                <Text strong>Đã chọn {selectedRowKeys.length} hợp đồng</Text>
                            </div>
                            <Button
                                danger
                                onClick={handleBulkDelete}
                                icon={<DeleteOutlined />}
                            >
                                Xóa đã chọn
                            </Button>
                        </div>
                    </Card>
                )}

                {}
                <Card 
                    style={{ 
                        borderRadius: '12px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                        background: '#ffffff',
                        border: '1px solid #e8e8e8'
                    }}
                >
                    <Table
                        rowSelection={rowSelection}
                        columns={columns}
                        dataSource={filteredContracts}
                        rowKey="id"
                        bordered
                        pagination={{
                            pageSize: 10,
                            showQuickJumper: true,
                            showTotal: (total, range) => 
                                `${range[0]}-${range[1]} của ${total} hợp đồng`,
                            pageSizeOptions: ['5', '10', '20', '50'],
                            showSizeChanger: true,
                            size: 'default'
                        }}
                        loading={loading}
                        scroll={{x: 1000}}
                        rowClassName={(record, index) => 
                            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
                        }
                    />
                </Card>
            </div>

            <ContractPage
                open={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    setSelectedContract(null);
                    setModalMode("add");
                }}
                contract={selectedContract}
                mode={modalMode}
                onModeChange={setModalMode}
                onSaved={(savedContract) => {
                    if (selectedContract) {
                        setContracts((prev) => 
                            prev.map((c) => c.id === savedContract.id ? savedContract : c)
                        );
                    } else {
                        setContracts((prev) => [...prev, savedContract]);
                    }
                }}
            />
        </div>
    );
};
export default Contracts;