import React, { useEffect, useState } from "react";
import {
    Table, 
    Button, 
    Space, 
    Popconfirm, 
    Input, 
    Spin, 
    Card, 
    Col, 
    Row, 
    Tooltip,
    Typography,
    Tag,
    Statistic,
    Avatar,
    Badge,
    Divider
} from "antd";
import {
    EditOutlined, 
    DeleteOutlined, 
    SearchOutlined, 
    PlusOutlined, 
    AppstoreOutlined,
    TeamOutlined,
    CrownOutlined,
    UserOutlined,
    FilterOutlined,
    BankOutlined,
    SettingOutlined,
    EyeOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import DepartmentAdd from "../../components/DepartmentAdd.jsx";
import PositionModal from "../../components/PositionModal.jsx";
const { Search } = Input;
const { Title, Text } = Typography;

const DepartmentList = () => {
    const [departments, setDepartments] = useState([]);
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editDepartment, setEditDepartment] = useState(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editPosition,setEditPosition] = useState(null);
    const [isPositionModelOpen,setIsPositionModelOpen] = useState(false);
    const [employees, setEmployees] = useState([]);
    const [mode, setMode] = useState("department");
    const [modalMode, setModalMode] = useState("add"); // "add", "edit", "view"
    const [positionModalMode, setPositionModalMode] = useState("add"); // "add", "edit", "view"

    const [selectedRowKeys, setSelectedRowKeys] = useState([]);

    const fetchEmployees = async () => {
        try {
            const empRes = await axios.get("http://localhost:8080/api/employees");
            setEmployees(empRes.data || []);
        } catch (error) {
            toast.error(error.message);
        }
    };

    const fetchDepartments = async () => {
        try {
            const depRes= await axios.get("http://localhost:8080/api/departments")
            setDepartments(depRes.data || []);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };
    const fetchPositions = async () => {
        try{
            const posRes = await axios.get("http://localhost:8080/api/positions")
            setPositions(posRes.data || [])
        }catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        fetchDepartments();
        fetchPositions();
        fetchEmployees()
    }, []);

    // Refresh positions when switching to position mode
    useEffect(() => {
        if (mode === "position") {
            fetchPositions();
        }
    }, [mode]);

    const getEmployeeNameById = (id) => {
        if (!id) return "";
        const emp = employees.find((e) => e.id === id);
        return emp ? emp.name : "";
    };

    const handleSearch = (value) => {
        try{
            const trimmedValue = value.trim();
            if (!trimmedValue) {
                fetchDepartments();
                fetchPositions();
                return;
            }
            if (mode === "department") {
                axios.get(`http://localhost:8080/api/departments/search?q=${trimmedValue}`)
                    .then((res) => setDepartments(res.data))
                    .catch(() => toast.error("Không thể tìm kiếm phòng ban"));
            } else {
                axios.get(`http://localhost:8080/api/positions/search?q=${trimmedValue}`)
                    .then((res) => setPositions(res.data))
                    .catch(() => toast.error("Không thể tìm kiếm chức vụ"));
            }
        }catch{
            toast.error("Không thể tìm kiếm");
        }
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/departments/${id}`);
            setDepartments((prev) => prev.filter((d) => d.id !== id));
            toast.success("Xóa thành công");
        } catch (error) {
            console.log(error);
            toast.error("Không thể xóa");
        }
    };

    const handleDeletePosition = async (id) => {
        try{
            await axios.delete(`http://localhost:8080/api/positions/${id}`)
            setPositions((prev) => prev.filter((p) => p.id !== id));
            fetchDepartments()
            toast.success("Xóa thành công");
        }catch (error){
            console.log(error)
            toast.error("Không thể xóa")
        }
    }

    const handleBulkDeletion = async () => {
        try {
            if ( mode === "department"){
                await axios.delete("http://localhost:8080/api/departments/bulk-delete",{
                    data: selectedRowKeys,
                });
                setDepartments((prev) => prev.filter((dep) => !selectedRowKeys.includes(dep.id)));
                setSelectedRowKeys([]);
                toast.success("Xóa phòng ban thành công");
            }else{
                await axios.delete("http://localhost:8080/api/positions/bulk-delete",{
                    data: selectedRowKeys,
                });
                setPositions((prev) => prev.filter((po) => !selectedRowKeys.includes(po.id)));
                fetchDepartments()
                setSelectedRowKeys([]);
                toast.success("Xóa vị trí thành công");
            }
        }catch{
            toast.error("Không thể xóa phòng ban")
        }
    }

    const rowSelection = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
    };

    const depColumns = [
        { 
            title: "Phòng ban", 
            key: "department",
            width: 200,
            render: (_, record) => (
                <Space>
                    <Avatar 
                        size={40} 
                        icon={<BankOutlined />}
                        style={{ background: '#1890ff' }}
                    />
                    <div>
                        <Text strong>{record.name}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {record.description || "Không có mô tả"}
                        </Text>
                    </div>
                </Space>
            )
        },
        { 
            title: "Mô tả", 
            dataIndex: "description",
            width: 250,
            render: (desc) => <Text>{desc || "-"}</Text>
        },
        {
            title: "Các vị trí",
            dataIndex: "positions",
            width: 200,
            render: (positions) => (
                <div>
                    {positions?.length > 0 ? (
                        positions.slice(0, 2).map((p, index) => (
                            <Tag key={index} color="blue" style={{ marginBottom: '4px' }}>
                                {p.name}
                            </Tag>
                        ))
                    ) : (
                        <Tag color="default">Chưa có vị trí</Tag>
                    )}
                    {positions?.length > 2 && (
                        <Tag color="purple">+{positions.length - 2} khác</Tag>
                    )}
                </div>
            ),
        },
        {
            title: "Quản lý",
            dataIndex: "managerId",
            width: 150,
            render: (managerId) => (
                <Space>
                    <UserOutlined style={{ color: '#8c8c8c' }} />
                    <Text>{getEmployeeNameById(managerId) || "-"}</Text>
                </Space>
            )
        },
        {
            title: "Hành động",
            key: "action",
            fixed: "right",
            width: 150,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => {
                                setEditDepartment(record);
                                setModalMode("view");
                                setIsAddModalOpen(true);
                            }}
                        />
                    </Tooltip>
                    <Tooltip title="Sửa phòng ban">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => {
                                setEditDepartment(record);
                                setModalMode("edit");
                                setIsAddModalOpen(true);
                            }}
                        />
                    </Tooltip>
                    <Popconfirm
                        title="Bạn có chắc muốn xóa?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Tooltip title="Xóa phòng ban">
                            <Button danger size="small" icon={<DeleteOutlined />} />
                        </Tooltip>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const posColumns = [
        { 
            title: "Vị trí", 
            key: "position",
            width: 200,
            render: (_, record) => (
                <Space>
                    <Avatar 
                        size={40} 
                        icon={<CrownOutlined />}
                        style={{ background: '#52c41a' }}
                    />
                    <div>
                        <Text strong>{record.name}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {record.description || "Không có mô tả"}
                        </Text>
                    </div>
                </Space>
            )
        },
        { 
            title: "Mô tả", 
            dataIndex: "description",
            width: 300,
            render: (desc) => <Text>{desc || "-"}</Text>
        },
        {
            title: "Hành động",
            key: "action",
            fixed: "right",
            width: 150,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            size="small"
                            icon={<EyeOutlined />}
                            onClick={() => {
                                setEditPosition(record);
                                setPositionModalMode("view");
                                setIsPositionModelOpen(true);
                            }}
                        />
                    </Tooltip>
                    <Tooltip title="Sửa vị trí">
                        <Button
                            size="small"
                            icon={<EditOutlined />}
                            onClick={() => {
                                setEditPosition(record);
                                setPositionModalMode("edit");
                                setIsPositionModelOpen(true);
                            }}
                        />
                    </Tooltip>
                    <Popconfirm
                        title="Bạn có chắc muốn xóa?"
                        onConfirm={() => handleDeletePosition(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                    >
                        <Tooltip title="Xóa vị trí">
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
                                🏢 Quản lý Phòng ban và Vị trí
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                Quản lý cơ cấu tổ chức và vị trí công việc
                            </Text>
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <Button
                                type={mode === "department" ? "primary" : "default"}
                                icon={<BankOutlined />}
                                onClick={() => setMode("department")}
                                style={{ borderRadius: '8px' }}
                            >
                                Phòng ban
                            </Button>
                            <Button
                                type={mode === "position" ? "primary" : "default"}
                                icon={<CrownOutlined />}
                                onClick={() => setMode("position")}
                                style={{ borderRadius: '8px' }}
                            >
                                Vị trí
                            </Button>
                        </div>
                    </div>

                    {}
                    <Card 
                        style={{ 
                            background: '#fafafa',
                            border: '1px solid #e8e8e8',
                            borderRadius: '8px'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                <FilterOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                <Text strong>Bộ lọc và tìm kiếm</Text>
                            </div>
                            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                {mode === "department" ? (
                                    <Button
                                        icon={<PlusOutlined/>}
                                        onClick={() => {
                                            setEditDepartment(null);
                                            setModalMode("add");
                                            setIsAddModalOpen(true);
                                        }}
                                        style={{ borderRadius: '8px' }}
                                    >
                                        Thêm phòng ban
                                    </Button>
                                ) : (
                                    <Button
                                        icon={<PlusOutlined/>}
                                        onClick={() => {
                                            setEditPosition(null);
                                            setPositionModalMode("add");
                                            setIsPositionModelOpen(true);
                                        }}
                                        style={{ borderRadius: '8px' }}
                                    >
                                        Thêm vị trí
                                    </Button>
                                )}
                                <Search
                                    placeholder={`Tìm kiếm ${mode === "department" ? "phòng ban" : "vị trí"}`}
                                    allowClear
                                    enterButton={<SearchOutlined/>}
                                    onSearch={handleSearch}
                                    style={{ width: '300px' }}
                                />
                            </div>
                        </div>
                    </Card>
                </Card>

                {}
                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} sm={12}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Tổng phòng ban</span>}
                                value={departments.length}
                                valueStyle={{ color: '#1890ff' }}
                                prefix={<BankOutlined style={{ color: '#1890ff' }} />}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            <Statistic
                                title={<span style={{ color: '#8c8c8c' }}>Tổng vị trí</span>}
                                value={positions.length}
                                valueStyle={{ color: '#52c41a' }}
                                prefix={<CrownOutlined style={{ color: '#52c41a' }} />}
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
                                <Text strong>Đã chọn {selectedRowKeys.length} {mode === "department" ? "phòng ban" : "vị trí"}</Text>
                            </div>
                            <Button
                                danger
                                onClick={handleBulkDeletion}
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
                    {loading ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                            <Spin size="large" />
                        </div>
                    ) : (
                        <Table
                            rowSelection={rowSelection}
                            columns={mode === "department" ? depColumns : posColumns}
                            dataSource={mode === "department" ? departments : positions}
                            rowKey="id"
                            bordered
                            pagination={{
                                pageSize: 10,
                                showQuickJumper: true,
                                showTotal: (total, range) => 
                                    `${range[0]}-${range[1]} của ${total} ${mode === "department" ? "phòng ban" : "vị trí"}`,
                                pageSizeOptions: ['5', '10', '20', '50'],
                                showSizeChanger: true,
                                size: 'default'
                            }}
                            scroll={{x: 800}}
                            rowClassName={(record, index) => 
                                index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
                            }
                        />
                    )}
                </Card>
            </div>

            <DepartmentAdd
                open={isAddModalOpen}
                onClose={() => {
                    setIsAddModalOpen(false);
                    setEditDepartment(null);
                    setModalMode("add");
                }}
                department={editDepartment}
                mode={modalMode}
                onAdded={async (saved) => {
                    setDepartments((prev) =>
                        prev.some((d) => d.id === saved.id)
                            ? prev.map((d) => (d.id === saved.id ? saved : d))
                            : [...prev, saved]
                    );
                    fetchDepartments();
                    // Refresh positions list when department is added/updated
                    fetchPositions();
                }}
                onModeChange={setModalMode}
            />
            <PositionModal
                open={isPositionModelOpen}
                onClose={() => {
                    setIsPositionModelOpen(false)
                    setEditPosition(null);
                    setPositionModalMode("add");
                }}
                position={editPosition}
                mode={positionModalMode}
                onSaved={() => fetchPositions()}
                onModeChange={setPositionModalMode}
            />
        </div>
    );
};

export default DepartmentList;
