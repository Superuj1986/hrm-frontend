import React, { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate} from "react-router-dom";
import {
    Table, 
    Button, 
    Space, 
    Popconfirm, 
    Select, 
    Input, 
    Row, 
    Col, 
    Card, 
    Tooltip,
    Typography,
    Tag,
    Statistic,
    Avatar,
    Badge,
    Spin,
    Skeleton
} from "antd";
import {
    EditOutlined, 
    DeleteOutlined, 
    SearchOutlined, 
    PlusOutlined, 
    UserOutlined, 
    EyeOutlined,
    TeamOutlined,
    CrownOutlined,
    ClockCircleOutlined,
    StopOutlined,
    FilterOutlined
} from "@ant-design/icons";
import EmployeeFormModal from "../../components/EmployeeFormModal.jsx";
import debounce from "../../utils/debounce.js";
import { useNotification } from "../../context/NotificationContext.jsx";

const { Option } = Select;
const { Search } = Input;
const { Title, Text } = Typography;

const EmployeeList = () => {
    const navigate = useNavigate();
    const { triggerRefresh } = useNotification();
    const [employees, setEmployees] = useState([]);
    const [department, setDepartment] = useState([]);
    const [position, setPosition] = useState([]);
    const [loading, setLoading] = useState(true);
    const [employeesLoading, setEmployeesLoading] = useState(true);
    const [departmentsLoading, setDepartmentsLoading] = useState(true);
    const [positionsLoading, setPositionsLoading] = useState(true);
    const [selectedId, setSelectedId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [selectedPosition, setSelectedPosition] = useState(null);
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [searchValue, setSearchValue] = useState("");

    const fetchEmployees = async () => {
        try {
            setEmployeesLoading(true);
            const empRes = await axios.get("http://localhost:8080/api/employees");
            setEmployees(empRes.data || []);
        } catch (error) {
            toast.error("Không thể tải danh sách nhân viên");
        } finally {
            setEmployeesLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            setDepartmentsLoading(true);
            const depRes = await axios.get("http://localhost:8080/api/employees/departments");
            setDepartment(depRes.data || []);
        } catch (error) {
            toast.error("Không thể tải danh sách phòng ban");
        } finally {
            setDepartmentsLoading(false);
        }
    };

    const fetchPositions = async () => {
        try {
            setPositionsLoading(true);
            const posRes = await axios.get("http://localhost:8080/api/employees/positions");
            setPosition(posRes.data || []);
        } catch (error) {
            toast.error("Không thể tải danh sách vị trí");
        } finally {
            setPositionsLoading(false);
        }
    };

    const fetchList = async () => {
        setLoading(true);
        await Promise.all([
            fetchEmployees(),
            fetchDepartments(),
            fetchPositions()
        ]);
        setLoading(false);
    };

    useEffect(() => {
        fetchList();
    }, []);

    const debouncedSearch = useCallback(
        debounce(async (value) => {
            try {
                if (!value || value.trim() === "") {
                    await fetchEmployees();
                    return;
                }
                setEmployeesLoading(true);
                const res = await axios.get(`http://localhost:8080/api/employees/search?q=${value}`);
                setEmployees(res.data);
            } catch {
                toast.error("Không thể tìm kiếm nhân viên");
            } finally {
                setEmployeesLoading(false);
            }
        }, 300),
        []
    );

    const handleSearch = (value) => {
        setSearchValue(value);
        debouncedSearch(value);
    };

    const filteredEmployees = useMemo(() => {
        return employees.filter((emp) => {
            const matchDep = selectedDepartment ? emp.departmentId === selectedDepartment : true;
            const matchPos = selectedPosition ? emp.positionId === selectedPosition : true;
            return matchDep && matchPos;
        });
    }, [employees, selectedDepartment, selectedPosition]);

    const statistics = useMemo(() => {
        const totalEmployees = filteredEmployees.length;
        const activeEmployees = filteredEmployees.filter((e) => e.status === "active").length;
        const inactiveEmployees = filteredEmployees.filter((e) => e.status === "inactive").length;
        const internEmployees = filteredEmployees.filter((e) => e.status === "intern").length;
        
        return {
            totalEmployees,
            activeEmployees,
            inactiveEmployees,
            internEmployees
        };
    }, [filteredEmployees]);

    const handleAdd = () => {
        setSelectedId(null);
        setIsModalOpen(true);
    };

    const handleEdit = (id) => {
        console.log('Edit button clicked for employee ID:', id);
        setSelectedId(id);
        setIsModalOpen(true);
    };

    const handleSaved = useCallback((saved) => {
        if (selectedId) {
            setEmployees((prev) => prev.map((emp) => (emp.id === saved.id ? saved : emp)));
            toast.success("Cập nhật nhân viên thành công");
        } else {
            setEmployees((prev) => [...prev, saved]);
            toast.success("Thêm nhân viên thành công");
        }
        // Trigger notification refresh
        triggerRefresh();
    }, [selectedId, triggerRefresh]);

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/employees/${id}`);
            setEmployees((prev) => prev.filter((emp) => emp.id !== id));
            toast.success("Xóa nhân viên thành công");
            // Trigger notification refresh
            triggerRefresh();
        } catch {
            toast.error("Không thể xóa nhân viên");
        }
    };

    const handleBulkDelete = async () => {
        try {
            await axios.delete("http://localhost:8080/api/employees/bulk-delete", {
                data: selectedRowKeys, // truyền array id
            });
            setEmployees((prev) => prev.filter((emp) => !selectedRowKeys.includes(emp.id)));
            setSelectedRowKeys([]);
            toast.success("Xóa nhân viên thành công");
            // Trigger notification refresh
            triggerRefresh();
        } catch {
            toast.error("Không thể xóa nhân viên");
        }
    }

    const getStatusColor = useCallback((status) => {
        switch (status?.toLowerCase()) {
            case 'active':
                return 'green';
            case 'inactive':
                return 'red';
            case 'intern':
                return 'blue';
            default:
                return 'default';
        }
    }, []);

    const getStatusText = useCallback((status) => {
        const statusMap = {
            intern: "Thực tập",
            active: "Chính thức",
            inactive: "Nghỉ việc"
        };
        return statusMap[status] || status;
    }, []);

    const rowSelection = {
        selectedRowKeys,
        onChange: (newSelectedRowKeys) => {
            setSelectedRowKeys(newSelectedRowKeys);
        },
    };

    const columns = useMemo(() => [
        { 
            title: "Nhân viên", 
            key: "employee",
            width: 200,
            render: (_, record) => (
                <Space>
                    <Avatar 
                        size={40} 
                        icon={<UserOutlined />}
                        style={{ background: '#1890ff' }}
                    />
                    <div>
                        <Text strong>{record.name}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {record.positionName}
                        </Text>
                    </div>
                </Space>
            )
        },
        {
            title: "Ngày sinh",
            dataIndex: "dob",
            key: "dob",
            width: 120,
            render: (dob) => (dob ? new Date(dob).toLocaleDateString("vi-VN") : "-"),
        },
        { 
            title: "Giới tính", 
            dataIndex: "gender", 
            key: "gender",
            width: 100,
            render: (gender) => <Text>{gender}</Text>
        },
        { 
            title: "Email", 
            dataIndex: "email", 
            key: "email",
            width: 200,
            render: (email) => <Text>{email}</Text>
        },
        { 
            title: "SĐT", 
            dataIndex: "phone", 
            key: "phone",
            width: 120,
            render: (phone) => <Text>{phone}</Text>
        },
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            width: 120,
            render: (status) => (
                <Tag color={getStatusColor(status)}>
                    {getStatusText(status)}
                </Tag>
            )
        },
        {
            title: "Phòng ban",
            dataIndex: "departmentName",
            key: "departmentName",
            width: 150,
            render: (departmentName) => (
                <Tag color="blue">{departmentName || "-"}</Tag>
            ),
        },
        {
            title: "Vị trí",
            dataIndex: "positionName",
            key: "positionName",
            width: 150,
            render: (positionName) => (
                <Tag color="purple">{positionName || "-"}</Tag>
            ),
        },
        {
            title: "Hành động",
            key: "action",
            fixed: "right",
            width: 120,
            render: (_, record) => (
                <Space>
                    <Tooltip title="Xem chi tiết">
                        <Button
                            size="small"
                            icon={<EyeOutlined/>}
                            onClick={() => navigate(`/chi-tiet-nhan-vien/${record.id}`)}
                        />
                    </Tooltip>
                    <Tooltip title="Sửa thông tin">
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
                        <Tooltip title="Xóa nhân viên">
                            <Button danger size="small" icon={<DeleteOutlined />} />
                        </Tooltip>
                    </Popconfirm>
                </Space>
            ),
        },
    ], [getStatusColor, getStatusText, navigate, handleEdit, handleDelete]);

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
                                👥 Danh sách nhân viên
                            </Title>
                            <Text type="secondary" style={{ fontSize: '16px' }}>
                                Quản lý thông tin nhân viên trong hệ thống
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
                            Thêm nhân viên
                        </Button>
                    </div>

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
                            <Col xs={24} sm={8}>
                                {departmentsLoading ? (
                                    <Skeleton.Input active size="large" style={{ width: '100%' }} />
                                ) : (
                                    <Select
                                        allowClear
                                        placeholder="Lọc theo phòng ban"
                                        style={{ width: '100%' }}
                                        onChange={setSelectedDepartment}
                                        suffixIcon={<TeamOutlined />}
                                    >
                                        {department.map((d) => (
                                            <Option key={d.id} value={d.id}>
                                                {d.name}
                                            </Option>
                                        ))}
                                    </Select>
                                )}
                            </Col>
                            <Col xs={24} sm={8}>
                                {positionsLoading ? (
                                    <Skeleton.Input active size="large" style={{ width: '100%' }} />
                                ) : (
                                    <Select
                                        allowClear
                                        placeholder="Lọc theo vị trí"
                                        style={{ width: '100%' }}
                                        onChange={setSelectedPosition}
                                        suffixIcon={<CrownOutlined />}
                                    >
                                        {position.map((p) => (
                                            <Option key={p.id} value={p.id}>
                                                {p.name}
                                            </Option>
                                        ))}
                                    </Select>
                                )}
                            </Col>
                            <Col xs={24} sm={8}>
                                <Search
                                    placeholder="Tìm kiếm nhân viên"
                                    allowClear
                                    enterButton={<SearchOutlined />}
                                    onSearch={handleSearch}
                                    value={searchValue}
                                    onChange={(e) => setSearchValue(e.target.value)}
                                    style={{ width: '100%' }}
                                />
                            </Col>
                        </Row>
                    </Card>
                </Card>

                <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            {employeesLoading ? (
                                <Skeleton active paragraph={{ rows: 1 }} />
                            ) : (
                                <Statistic
                                    title={<span style={{ color: '#8c8c8c' }}>Tổng nhân viên</span>}
                                    value={statistics.totalEmployees}
                                    valueStyle={{ color: '#1890ff' }}
                                    prefix={<UserOutlined style={{ color: '#1890ff' }} />}
                                />
                            )}
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            {employeesLoading ? (
                                <Skeleton active paragraph={{ rows: 1 }} />
                            ) : (
                                <Statistic
                                    title={<span style={{ color: '#8c8c8c' }}>Chính thức</span>}
                                    value={statistics.activeEmployees}
                                    valueStyle={{ color: '#52c41a' }}
                                    prefix={<CrownOutlined style={{ color: '#52c41a' }} />}
                                />
                            )}
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            {employeesLoading ? (
                                <Skeleton active paragraph={{ rows: 1 }} />
                            ) : (
                                <Statistic
                                    title={<span style={{ color: '#8c8c8c' }}>Thực tập</span>}
                                    value={statistics.internEmployees}
                                    valueStyle={{ color: '#1890ff' }}
                                    prefix={<ClockCircleOutlined style={{ color: '#1890ff' }} />}
                                />
                            )}
                        </Card>
                    </Col>
                    <Col xs={24} sm={6}>
                        <Card 
                            style={{ 
                                borderRadius: '8px',
                                background: '#ffffff',
                                border: '1px solid #e8e8e8',
                                textAlign: 'center'
                            }}
                        >
                            {employeesLoading ? (
                                <Skeleton active paragraph={{ rows: 1 }} />
                            ) : (
                                <Statistic
                                    title={<span style={{ color: '#8c8c8c' }}>Nghỉ việc</span>}
                                    value={statistics.inactiveEmployees}
                                    valueStyle={{ color: '#ff4d4f' }}
                                    prefix={<StopOutlined style={{ color: '#ff4d4f' }} />}
                                />
                            )}
                        </Card>
                    </Col>
                </Row>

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
                                <Text strong>Đã chọn {selectedRowKeys.length} nhân viên</Text>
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
                        dataSource={filteredEmployees}
                        rowKey="id"
                        bordered
                        pagination={{
                            pageSize: 10,
                            showTotal: (total, range) => 
                                `${range[0]}-${range[1]} của ${total} nhân viên`,
                            pageSizeOptions: ['5', '10', '20', '50'],
                            showSizeChanger: true,
                            size: 'default'
                        }}
                        loading={employeesLoading}
                        scroll={{x: 1200}}
                        rowClassName={(record, index) => 
                            index % 2 === 0 ? 'table-row-light' : 'table-row-dark'
                        }
                    />
                </Card>
            </div>

            <EmployeeFormModal
                employeeId={selectedId}
                open={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSaved={handleSaved}
            />
        </div>
    );
};

export default EmployeeList;
