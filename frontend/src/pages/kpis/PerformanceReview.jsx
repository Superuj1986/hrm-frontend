import React, { useState, useEffect, useMemo } from "react";
import {
    Tabs,
    Table,
    Button,
    Space,
    Card,
    Typography,
    Avatar,
    Badge,
    Tooltip,
    Tag,
    Modal,
    Form,
    Input,
    InputNumber,
    Select,
    DatePicker,
    Divider,
    Popconfirm,
    message,
    Row,
    Col,
    Statistic
} from "antd";
import {
    PlusOutlined,
    EditOutlined,
    DeleteOutlined,
    EyeOutlined,
    TrophyOutlined,
    CheckCircleOutlined,
    FileTextOutlined,
    UserOutlined,
    CalendarOutlined,
    AimOutlined,
    PercentageOutlined,
    SaveOutlined,
    CloseOutlined,
    SettingOutlined,
    TeamOutlined,
    ExclamationCircleOutlined,
    CheckOutlined,
    CloseCircleOutlined,
    SearchOutlined,
    FilterOutlined,
    BarChartOutlined
} from "@ant-design/icons";
import axios from "axios";
import { toast } from "react-toastify";
import dayjs from "dayjs";
import EmployeeSelectorModal from "../../components/EmployeeSelectorModal.jsx";

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Search } = Input;

// Mapping tiếng Anh -> tiếng Việt
const TYPE_OPTIONS = [
    { value: "quantitative", label: "Định lượng" },
    { value: "qualitative", label: "Định tính" },
    { value: "project", label: "Dự án" },
    { value: "behavior", label: "Hành vi" },
    { value: "development", label: "Phát triển" },
];

const SCORING_TYPE_OPTIONS = [
    { value: "KPI", label: "KPI" },
    { value: "OKR", label: "OKR" },
    { value: "BSC", label: "BSC" },
    { value: "MBO", label: "MBO" },
];

const STATUS_OPTIONS = [
    { value: "active", label: "Hoạt động" },
    { value: "inactive", label: "Không hoạt động" },
];

const ASSIGNMENT_STATUS_OPTIONS = [
    { value: "Assigned", label: "Đã giao" },
    { value: "In_Progress", label: "Đang thực hiện" },
    { value: "Completed", label: "Hoàn thành" },
    { value: "Pending", label: "Chờ xử lý" },
];

// Helper functions
const getTypeLabel = (value) => TYPE_OPTIONS.find(o => o.value === value)?.label || value || '-';
const getScoringTypeLabel = (value) => SCORING_TYPE_OPTIONS.find(o => o.value === value)?.label || value || '-';
const getStatusLabel = (value) => STATUS_OPTIONS.find(o => o.value === value)?.label || value || '-';
const getAssignmentStatusLabel = (value) => {
    const found = ASSIGNMENT_STATUS_OPTIONS.find(o => o.value?.toLowerCase() === value?.toLowerCase());
    return found?.label || value || '-';
};

const PerformanceReview = () => {
    const [taskMasters, setTaskMasters] = useState([]);
    const [taskAssignments, setTaskAssignments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [assignmentLoading, setAssignmentLoading] = useState(false);
    const [selectedMasterRowKeys, setSelectedMasterRowKeys] = useState([]);
    const [selectedAssignmentRowKeys, setSelectedAssignmentRowKeys] = useState([]);
    
    // Modal state
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState("view"); // view | edit | add
    const [modalType, setModalType] = useState("master"); // master | assignment
    const [selectedRecord, setSelectedRecord] = useState(null);
    const [form] = Form.useForm();

    // Employee selector modal
    const [employeeSelectorOpen, setEmployeeSelectorOpen] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    // Inline editing for actualValue
    const [editingActualValue, setEditingActualValue] = useState({});
    const [actualValueInputs, setActualValueInputs] = useState({});

    // Search and filter states
    const [masterSearchValue, setMasterSearchValue] = useState("");
    const [filteredTaskMasters, setFilteredTaskMasters] = useState([]);
    const [filteredTaskAssignments, setFilteredTaskAssignments] = useState([]);
    
    // Filter states
    const [masterTypeFilter, setMasterTypeFilter] = useState(null);
    const [masterScoringTypeFilter, setMasterScoringTypeFilter] = useState(null);
    const [masterStatusFilter, setMasterStatusFilter] = useState(null);
    const [assignmentDepartmentFilter, setAssignmentDepartmentFilter] = useState(null);

    // Departments state
    const [departments, setDepartments] = useState([]);

    // Map employeeId -> employeeName
    const employeeMap = useMemo(() => {
        const map = {};
        employees.forEach(emp => {
            map[emp.id] = emp.name;
        });
        return map;
    }, [employees]);

    const getEmployeeName = (employeeId) => employeeMap[employeeId] || employeeId || '-';

    const fetchEmployees = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/employees");
            setEmployees(res.data || []);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchDepartments = async () => {
        try {
            const res = await axios.get("http://localhost:8080/api/employees/departments");
            setDepartments(res.data || []);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchTaskMasters = async () => {
        try {
            setLoading(true);
            const res = await axios.get("http://localhost:8080/api/kpi-master");
            setTaskMasters(res.data || []);
            setFilteredTaskMasters(res.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Không thể tải danh sách công việc");
        } finally {
            setLoading(false);
        }
    };

    const fetchTaskAssignments = async () => {
        try {
            setAssignmentLoading(true);
            const res = await axios.get("http://localhost:8080/api/kpi-assignment");
            setTaskAssignments(res.data || []);
            setFilteredTaskAssignments(res.data || []);
        } catch (error) {
            console.error(error);
            toast.error("Không thể tải danh sách giao việc");
        } finally {
            setAssignmentLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
        fetchDepartments();
        fetchTaskMasters();
        fetchTaskAssignments();
    }, []);

    // Modal handlers
    const openModal = (type, mode, record = null) => {
        setModalType(type);
        setModalMode(mode);
        setSelectedRecord(record);
        setModalOpen(true);
        
        if (mode === "add") {
            form.resetFields();
            setSelectedEmployee(null);
            if (type === "master") {
                form.setFieldsValue({ status: "active" });
            }
        } else if (record) {
            if (type === "master") {
                form.setFieldsValue({
                    name: record.name,
                    description: record.description,
                    type: record.type,
                    scoringType: record.scoringType,
                    unit: record.unit,
                    status: record.status,
                });
            } else {
                // For assignment, set selected employee info
                const empName = getEmployeeName(record.employeeId);
                const employee = employees.find(emp => emp.id === record.employeeId);
                setSelectedEmployee({ 
                    id: record.employeeId, 
                    name: empName,
                    department: employee ? { id: employee.departmentId, name: employee.departmentName } : null
                });
                
                form.setFieldsValue({
                    kpiId: record.taskMaster?.id,
                    employeeId: record.employeeId,
                    departmentId: record.departmentId || employee?.departmentId,
                    period: record.period ? dayjs(record.period, 'YYYY-MM') : null,
                    targetValue: record.targetValue,
                    weight: record.weight,
                    status: record.status,
                });
            }
        }
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedRecord(null);
        setModalMode("view");
        setSelectedEmployee(null);
        form.resetFields();
    };

    const handleEmployeeSelect = (employeeId, employeeName, department) => {
        setSelectedEmployee({ id: employeeId, name: employeeName, department });
        form.setFieldsValue({ 
            employeeId,
            departmentId: department?.id
        });
        setEmployeeSelectorOpen(false);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            
            // Validation bổ sung cho assignment
            if (modalType === "assignment" && modalMode === "add") {
                if (!selectedEmployee) {
                    toast.error("Vui lòng chọn nhân viên trước khi lưu");
                    return;
                }
                if (!selectedEmployee.department || !selectedEmployee.department.id) {
                    toast.error("Nhân viên được chọn chưa có thông tin phòng ban");
                    return;
                }
            }
            
            // Format period field if it's a dayjs object
            if (values.period && values.period.format) {
                values.period = values.period.format('YYYY-MM');
            }
            
            if (modalType === "master") {
                if (modalMode === "add") {
                    await axios.post("http://localhost:8080/api/kpi-master", values);
                    toast.success("Tạo công việc thành công");
                } else if (modalMode === "edit" && selectedRecord) {
                    await axios.put(`http://localhost:8080/api/kpi-master/${selectedRecord.id}`, values);
                    toast.success("Cập nhật công việc thành công");
                }
                fetchTaskMasters();
            } else {
                if (modalMode === "add") {
                    // Thêm departmentId vào payload khi tạo assignment mới
                    const assignmentData = {
                        ...values,
                        departmentId: selectedEmployee?.department?.id
                    };
                    await axios.post("http://localhost:8080/api/kpi-assignment/assign", assignmentData);
                    toast.success("Giao việc thành công");
                } else if (modalMode === "edit" && selectedRecord) {
                    // Cập nhật departmentId khi edit
                    const updateData = {
                        ...values,
                        departmentId: selectedEmployee?.department?.id
                    };
                    await axios.put(`http://localhost:8080/api/kpi-assignment/${selectedRecord.id}`, updateData);
                    toast.success("Cập nhật thành công");
                }
                fetchTaskAssignments();
            }
            
            closeModal();
        } catch (error) {
            console.error("Chi tiết lỗi:", error);
            
            // Hiển thị lỗi cụ thể từ backend
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else if (error.message) {
                toast.error(`Lỗi: ${error.message}`);
            } else {
                toast.error("Có lỗi xảy ra khi lưu dữ liệu");
            }
        }
    };

    const switchToEdit = () => setModalMode("edit");

    // Delete handlers
    const handleDeleteMaster = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/kpi-master/${id}`);
            toast.success("Xóa công việc thành công");
            // Refresh both lists since deleting TaskMaster also deletes related TaskAssignments
            fetchTaskMasters();
            fetchTaskAssignments();
        } catch (error) {
            console.error(error);
            toast.error("Không thể xóa công việc");
        }
    };

    const handleDeleteAssignment = async (id) => {
        try {
            await axios.delete(`http://localhost:8080/api/kpi-assignment/${id}`);
            toast.success("Xóa giao việc thành công");
            fetchTaskAssignments();
        } catch (error) {
            console.error(error);
            toast.error("Không thể xóa giao việc");
        }
    };

    const handleBulkDeleteMasters = async () => {
        try {
            await axios.delete("http://localhost:8080/api/kpi-master/bulk-delete", {
                data: selectedMasterRowKeys
            });
            toast.success(`Xóa ${selectedMasterRowKeys.length} công việc thành công`);
            setSelectedMasterRowKeys([]);
            // Refresh both lists since deleting TaskMasters also deletes related TaskAssignments
            fetchTaskMasters();
            fetchTaskAssignments();
        } catch (error) {
            console.error(error);
            toast.error("Không thể xóa các công việc đã chọn");
        }
    };

    const handleBulkDeleteAssignments = async () => {
        try {
            await axios.delete("http://localhost:8080/api/kpi-assignment/bulk-delete", {
                data: selectedAssignmentRowKeys
            });
            toast.success(`Xóa ${selectedAssignmentRowKeys.length} giao việc thành công`);
            setSelectedAssignmentRowKeys([]);
            fetchTaskAssignments();
        } catch (error) {
            console.error(error);
            toast.error("Không thể xóa các giao việc đã chọn");
        }
    };

    // Inline editing handlers for actualValue
    const startEditingActualValue = (recordId, currentValue) => {
        setEditingActualValue({ ...editingActualValue, [recordId]: true });
        setActualValueInputs({ ...actualValueInputs, [recordId]: currentValue || '' });
    };

    const cancelEditingActualValue = (recordId) => {
        const newEditing = { ...editingActualValue };
        const newInputs = { ...actualValueInputs };
        delete newEditing[recordId];
        delete newInputs[recordId];
        setEditingActualValue(newEditing);
        setActualValueInputs(newInputs);
    };

    const saveActualValue = async (recordId) => {
        try {
            const actualScore = parseFloat(actualValueInputs[recordId]);
            if (isNaN(actualScore)) {
                message.error("Vui lòng nhập số hợp lệ");
                return;
            }

            await axios.put(`http://localhost:8080/api/kpi-assignment/update/${recordId}?actualScore=${actualScore}`);
            
            // Update both local states
            setTaskAssignments(prev => 
                prev.map(item => 
                    item.id === recordId 
                        ? { ...item, actualValue: actualScore }
                        : item
                )
            );

            setFilteredTaskAssignments(prev => 
                prev.map(item => 
                    item.id === recordId 
                        ? { ...item, actualValue: actualScore }
                        : item
                )
            );

            // Clear editing state
            cancelEditingActualValue(recordId);
            toast.success("Cập nhật giá trị thực tế thành công");
        } catch (error) {
            console.error(error);
            toast.error("Không thể cập nhật giá trị thực tế");
        }
    };

    const handleActualValueInputChange = (recordId, value) => {
        setActualValueInputs({ ...actualValueInputs, [recordId]: value });
    };

    // Search and filter handlers
    const handleMasterSearch = async (value) => {
        setMasterSearchValue(value);
        if (!value || value.trim() === "") {
            // Reset to original data and apply current filters
            let filtered = [...taskMasters];
            
            if (masterTypeFilter) {
                filtered = filtered.filter(item => item.type === masterTypeFilter);
            }
            if (masterScoringTypeFilter) {
                filtered = filtered.filter(item => item.scoringType === masterScoringTypeFilter);
            }
            if (masterStatusFilter) {
                filtered = filtered.filter(item => item.status === masterStatusFilter);
            }
            
            setFilteredTaskMasters(filtered);
            return;
        }
        
        try {
            const res = await axios.get(`http://localhost:8080/api/kpi-master/search?q=${value}`);
            let searchResults = res.data || [];
            
            // Apply current filters to search results
            if (masterTypeFilter) {
                searchResults = searchResults.filter(item => item.type === masterTypeFilter);
            }
            if (masterScoringTypeFilter) {
                searchResults = searchResults.filter(item => item.scoringType === masterScoringTypeFilter);
            }
            if (masterStatusFilter) {
                searchResults = searchResults.filter(item => item.status === masterStatusFilter);
            }
            
            setFilteredTaskMasters(searchResults);
        } catch (error) {
            console.error(error);
            toast.error("Không thể tìm kiếm công việc");
        }
    };

    const handleAssignmentSearch = async (value) => {
        console.log("Search function removed");
    };

    const handleMasterFilterChange = (filterType, value) => {
        let newTypeFilter = masterTypeFilter;
        let newScoringTypeFilter = masterScoringTypeFilter;
        let newStatusFilter = masterStatusFilter;

        switch (filterType) {
            case 'type':
                newTypeFilter = value;
                setMasterTypeFilter(value);
                break;
            case 'scoringType':
                newScoringTypeFilter = value;
                setMasterScoringTypeFilter(value);
                break;
            case 'status':
                newStatusFilter = value;
                setMasterStatusFilter(value);
                break;
        }

        let filtered = [...(masterSearchValue ? filteredTaskMasters : taskMasters)];
        
        if (newTypeFilter) {
            filtered = filtered.filter(item => item.type === newTypeFilter);
        }
        if (newScoringTypeFilter) {
            filtered = filtered.filter(item => item.scoringType === newScoringTypeFilter);
        }
        if (newStatusFilter) {
            filtered = filtered.filter(item => item.status === newStatusFilter);
        }
        
        setFilteredTaskMasters(filtered);
    };

    const handleAssignmentFilterChange = (filterType, value) => {
        let newDepartmentFilter = assignmentDepartmentFilter;

        switch (filterType) {
            case 'department':
                newDepartmentFilter = value;
                setAssignmentDepartmentFilter(value);
                break;
        }

        let filtered = [...taskAssignments];
        
        if (newDepartmentFilter) {
            filtered = filtered.filter(item => item.departmentId === newDepartmentFilter);
        }
        
        setFilteredTaskAssignments(filtered);
    };

    // Statistics calculations
    const masterStats = useMemo(() => {
        const total = filteredTaskMasters.length;
        const active = filteredTaskMasters.filter(m => m.status === 'active').length;
        const inactive = filteredTaskMasters.filter(m => m.status === 'inactive').length;
        const kpiCount = filteredTaskMasters.filter(m => m.scoringType === 'KPI').length;
        
        return { total, active, inactive, kpiCount };
    }, [filteredTaskMasters]);

    const assignmentStats = useMemo(() => {
        const total = filteredTaskAssignments.length;
        const assigned = filteredTaskAssignments.filter(a => a.status === 'Assigned').length;
        const inProgress = filteredTaskAssignments.filter(a => a.status === 'In_Progress').length;
        const completed = filteredTaskAssignments.filter(a => a.status === 'Completed').length;
        const hasActualValue = filteredTaskAssignments.filter(a => a.actualValue != null).length;
        
        return { total, assigned, inProgress, completed, hasActualValue };
    }, [filteredTaskAssignments]);

    // Row selections
    const masterRowSelection = {
        selectedRowKeys: selectedMasterRowKeys,
        onChange: (newKeys) => setSelectedMasterRowKeys(newKeys),
    };

    const assignmentRowSelection = {
        selectedRowKeys: selectedAssignmentRowKeys,
        onChange: (newKeys) => setSelectedAssignmentRowKeys(newKeys),
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed': return 'green';
            case 'assigned': return 'blue';
            case 'in_progress': return 'orange';
            case 'pending': return 'default';
            case 'active': return 'green';
            case 'inactive': return 'default';
            default: return 'default';
        }
    };

    // TaskMaster columns
    const masterColumns = [
        {
            title: "Tên công việc",
            key: "name",
            width: 250,
            render: (_, record) => (
                <Space>
                    <Avatar size="small" icon={<FileTextOutlined />} style={{ backgroundColor: '#52c41a' }} />
                    <div>
                        <Text strong>{record.name || '-'}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {getTypeLabel(record.type)}
                        </Text>
                    </div>
                </Space>
            ),
        },
        {
            title: "Mô tả",
            dataIndex: "description",
            key: "description",
            width: 200,
            render: (desc) => (
                <Text ellipsis={{ tooltip: desc }}>{desc || '-'}</Text>
            ),
        },
        {
            title: "Phương pháp",
            dataIndex: "scoringType",
            key: "scoringType",
            width: 100,
            render: (type) => <Tag color="purple">{getScoringTypeLabel(type)}</Tag>,
        },
        {
            title: "Đơn vị",
            dataIndex: "unit",
            key: "unit",
            width: 100,
            render: (unit) => <Text>{unit || '-'}</Text>,
        },
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            width: 120,
            render: (status) => (
                <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>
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
                        <Button size="small" icon={<EyeOutlined />} onClick={() => openModal("master", "view", record)} />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button size="small" icon={<EditOutlined />} onClick={() => openModal("master", "edit", record)} />
                    </Tooltip>
                    <Popconfirm
                        title="Xóa công việc"
                        description="Bạn có chắc chắn muốn xóa công việc này?"
                        onConfirm={() => handleDeleteMaster(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
                    >
                        <Tooltip title="Xóa">
                            <Button size="small" danger icon={<DeleteOutlined />} />
                        </Tooltip>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    // TaskAssignment columns
    const assignmentColumns = [
        {
            title: "Tên công việc",
            key: "taskName",
            width: 220,
            render: (_, record) => (
                <Space>
                    <Avatar size="small" icon={<FileTextOutlined />} style={{ backgroundColor: '#52c41a' }} />
                    <div>
                        <Text strong>{record.taskMaster?.name || '-'}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: '12px' }}>
                            {getTypeLabel(record.taskMaster?.type)}
                        </Text>
                    </div>
                </Space>
            ),
        },
        {
            title: "Nhân viên",
            dataIndex: "employeeId",
            key: "employeeId",
            width: 150,
            render: (employeeId) => (
                <Space>
                    <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
                    <Text>{getEmployeeName(employeeId)}</Text>
                </Space>
            ),
        },
        {
            title: "Phòng ban",
            dataIndex: "departmentId",
            key: "departmentId",
            width: 120,
            render: (departmentId) => {
                const department = departments.find(dept => dept.id === departmentId);
                return (
                    <Tag color="blue">
                        {department?.name || 'Chưa xác định'}
                    </Tag>
                );
            },
        },
        {
            title: "Kỳ đánh giá",
            dataIndex: "period",
            key: "period",
            width: 120,
        },
        {
            title: "Mục tiêu",
            dataIndex: "targetValue",
            key: "targetValue",
            width: 100,
            render: (value) => <Text>{value != null ? value : '-'}</Text>,
        },
        {
            title: "Thực tế",
            dataIndex: "actualValue",
            key: "actualValue",
            width: 140,
            render: (value, record) => {
                const isEditing = editingActualValue[record.id];
                
                if (isEditing) {
                    return (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <InputNumber
                                size="default"
                                value={actualValueInputs[record.id]}
                                onChange={(val) => handleActualValueInputChange(record.id, val)}
                                onPressEnter={() => saveActualValue(record.id)}
                                style={{ 
                                    width: '90px',
                                    fontSize: '14px'
                                }}
                                placeholder="0"
                                autoFocus
                            />
                            <Button 
                                size="small" 
                                type="text" 
                                icon={<CheckOutlined />} 
                                onClick={() => saveActualValue(record.id)}
                                style={{ 
                                    color: '#52c41a', 
                                    padding: '0 6px',
                                    minWidth: '24px',
                                    height: '24px'
                                }}
                            />
                            <Button 
                                size="small" 
                                type="text" 
                                icon={<CloseCircleOutlined />} 
                                onClick={() => cancelEditingActualValue(record.id)}
                                style={{ 
                                    color: '#ff4d4f', 
                                    padding: '0 6px',
                                    minWidth: '24px',
                                    height: '24px'
                                }}
                            />
                        </div>
                    );
                }

                return (
                    <div 
                        style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            gap: '6px',
                            cursor: 'pointer',
                            padding: '6px 8px',
                            borderRadius: '6px',
                            transition: 'all 0.2s',
                            border: '1px solid transparent',
                            minHeight: '32px'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#f0f8ff';
                            e.currentTarget.style.borderColor = '#1890ff';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'transparent';
                            e.currentTarget.style.borderColor = 'transparent';
                        }}
                        onClick={() => startEditingActualValue(record.id, value)}
                        title="Click để nhập giá trị thực tế"
                    >
                        <Text 
                            strong 
                            style={{ 
                                color: value != null ? '#52c41a' : '#8c8c8c',
                                fontSize: '14px',
                                minWidth: '40px'
                            }}
                        >
                            {value != null ? value : 'Chưa có'}
                        </Text>
                        <EditOutlined 
                            style={{ 
                                fontSize: '14px', 
                                color: '#1890ff', 
                                opacity: 0.7 
                            }} 
                        />
                    </div>
                );
            },
        },
        {
            title: "Trọng số",
            dataIndex: "weight",
            key: "weight",
            width: 100,
            render: (weight) => <Tag color="purple">{weight != null ? `${weight}%` : '-'}</Tag>,
        },
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            width: 120,
            render: (status) => (
                <Tag color={getStatusColor(status)}>{getAssignmentStatusLabel(status)}</Tag>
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
                        <Button size="small" icon={<EyeOutlined />} onClick={() => openModal("assignment", "view", record)} />
                    </Tooltip>
                    <Tooltip title="Chỉnh sửa">
                        <Button size="small" icon={<EditOutlined />} onClick={() => openModal("assignment", "edit", record)} />
                    </Tooltip>
                    <Popconfirm
                        title="Xóa giao việc"
                        description="Bạn có chắc chắn muốn xóa giao việc này?"
                        onConfirm={() => handleDeleteAssignment(record.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                        icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
                    >
                        <Tooltip title="Xóa">
                            <Button size="small" danger icon={<DeleteOutlined />} />
                        </Tooltip>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    const getModalTitle = () => {
        const typeText = modalType === "master" ? "công việc" : "giao việc";
        switch (modalMode) {
            case "add": return `Tạo ${typeText} mới`;
            case "edit": return `Chỉnh sửa ${typeText}`;
            default: return `Chi tiết ${typeText}`;
        }
    };

    const getModalFooter = () => {
        if (modalMode === "view") {
            return [
                <Button key="close" onClick={closeModal}>Đóng</Button>,
                <Button key="edit" type="primary" icon={<EditOutlined />} onClick={switchToEdit}>Chỉnh sửa</Button>
            ];
        }
        return [
            <Button key="cancel" icon={<CloseOutlined />} onClick={closeModal}>Hủy</Button>,
            <Button key="save" type="primary" icon={<SaveOutlined />} onClick={handleSave}>
                {modalMode === "add" ? "Tạo mới" : "Lưu thay đổi"}
            </Button>
        ];
    };

    const isViewMode = modalMode === "view";

    // Render TaskMaster Form
    const renderMasterForm = () => (
        <Form form={form} layout="vertical" disabled={isViewMode}>
            <Form.Item
                name="name"
                label="Tên công việc"
                rules={[{ required: true, message: 'Vui lòng nhập tên công việc' }]}
            >
                <Input placeholder="VD: Số lượng khách hàng mới" />
            </Form.Item>

            <Form.Item name="description" label="Mô tả">
                <TextArea rows={3} placeholder="Mô tả chi tiết công việc" />
            </Form.Item>

            <Space style={{ width: '100%' }} size="large">
                <Form.Item
                    name="type"
                    label="Loại công việc"
                    rules={[{ required: true, message: 'Vui lòng chọn loại' }]}
                    style={{ flex: 1 }}
                >
                    <Select placeholder="Chọn loại" options={TYPE_OPTIONS} />
                </Form.Item>

                <Form.Item
                    name="scoringType"
                    label="Phương pháp đánh giá"
                    rules={[{ required: true, message: 'Vui lòng chọn phương pháp' }]}
                    style={{ flex: 1 }}
                >
                    <Select placeholder="Chọn phương pháp" options={SCORING_TYPE_OPTIONS} />
                </Form.Item>
            </Space>

            <Space style={{ width: '100%' }} size="large">
                <Form.Item name="unit" label="Đơn vị" style={{ flex: 1 }}>
                    <Input placeholder="VD: khách, sản phẩm, %" />
                </Form.Item>

                <Form.Item name="status" label="Trạng thái" style={{ flex: 1 }}>
                    <Select placeholder="Chọn trạng thái" options={STATUS_OPTIONS} />
                </Form.Item>
            </Space>
        </Form>
    );

    // Render Assignment Form
    const renderAssignmentForm = () => (
        <>
            {selectedRecord?.taskMaster && (
                <>
                    <Divider orientation="left">
                        <Space><CheckCircleOutlined style={{ color: '#52c41a' }} />Thông tin công việc</Space>
                    </Divider>
                    <Card size="small" style={{ marginBottom: '16px', backgroundColor: '#fafafa' }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <Text><strong>Tên:</strong> {selectedRecord.taskMaster.name}</Text>
                            <Text><strong>Mô tả:</strong> {selectedRecord.taskMaster.description || '-'}</Text>
                            <Space>
                                <Tag color="blue">{getTypeLabel(selectedRecord.taskMaster.type)}</Tag>
                                <Tag color="purple">{getScoringTypeLabel(selectedRecord.taskMaster.scoringType)}</Tag>
                                <Tag>{selectedRecord.taskMaster.unit || '-'}</Tag>
                                <Tag color={selectedRecord.taskMaster.status === 'active' ? 'green' : 'default'}>
                                    {getStatusLabel(selectedRecord.taskMaster.status)}
                                </Tag>
                            </Space>
                        </Space>
                    </Card>
                </>
            )}

            <Divider orientation="left">
                <Space><UserOutlined style={{ color: '#1890ff' }} />Thông tin giao việc</Space>
            </Divider>

            <Form form={form} layout="vertical" disabled={isViewMode}>
                {modalMode === "add" && (
                    <Form.Item
                        name="kpiId"
                        label="Chọn công việc KPI"
                        rules={[{ required: true, message: 'Vui lòng chọn công việc' }]}
                    >
                        <Select placeholder="Chọn công việc từ danh sách" showSearch optionFilterProp="children">
                            {taskMasters
                                .filter(master => master.status === 'active')
                                .map(master => (
                                    <Select.Option key={master.id} value={master.id}>
                                        <Space>
                                            <Tag color="blue">{getTypeLabel(master.type)}</Tag>
                                            {master.name}
                                        </Space>
                                    </Select.Option>
                                ))
                            }
                        </Select>
                    </Form.Item>
                )}

                {/* Hidden field for departmentId */}
                <Form.Item name="departmentId" style={{ display: 'none' }}>
                    <Input />
                </Form.Item>

                <Form.Item
                    name="employeeId"
                    label="Nhân viên"
                    rules={[{ required: true, message: 'Vui lòng chọn nhân viên' }]}
                >
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        {selectedEmployee ? (
                            <div style={{ 
                                flex: 1, 
                                padding: '8px 12px', 
                                border: '1px solid #d9d9d9', 
                                borderRadius: '6px',
                                backgroundColor: '#f5f5f5'
                            }}>
                                <Space>
                                    <Avatar size="small" icon={<UserOutlined />} />
                                    <Text strong>{selectedEmployee.name}</Text>
                                    {selectedEmployee.department && (
                                        <Tag color="blue">{selectedEmployee.department.name}</Tag>
                                    )}
                                </Space>
                            </div>
                        ) : (
                            <div style={{ 
                                flex: 1, 
                                padding: '8px 12px', 
                                border: '1px dashed #d9d9d9', 
                                borderRadius: '6px',
                                color: '#8c8c8c'
                            }}>
                                Chưa chọn nhân viên
                            </div>
                        )}
                        {!isViewMode && (
                            <Button 
                                type="primary" 
                                onClick={() => setEmployeeSelectorOpen(true)}
                            >
                                Chọn nhân viên
                            </Button>
                        )}
                    </div>
                </Form.Item>

                <Form.Item
                    name="period"
                    label="Kỳ đánh giá"
                    rules={[{ required: true, message: 'Vui lòng chọn kỳ đánh giá' }]}
                >
                    <DatePicker
                        picker="month"
                        format="YYYY-MM"
                        placeholder="Chọn kỳ đánh giá"
                        style={{ width: '100%' }}
                    />
                </Form.Item>

                <Space style={{ width: '100%' }} size="large">
                    <Form.Item name="targetValue" label="Giá trị mục tiêu" style={{ flex: 1 }}>
                        <InputNumber style={{ width: '100%' }} placeholder="Nhập mục tiêu" />
                    </Form.Item>
                    <Form.Item name="weight" label="Trọng số (%)" style={{ flex: 1 }}>
                        <InputNumber style={{ width: '100%' }} min={0} max={100} placeholder="VD: 20" />
                    </Form.Item>
                </Space>

                <Form.Item name="status" label="Trạng thái">
                    <Select placeholder="Chọn trạng thái" options={ASSIGNMENT_STATUS_OPTIONS} />
                </Form.Item>
            </Form>
        </>
    );

    return (
        <div style={{ background: '#f5f7fa', minHeight: '100vh', padding: '24px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                <div style={{ marginBottom: '24px' }}>
                    <Title level={2} style={{ margin: 0 }}>
                        <TrophyOutlined style={{ marginRight: '12px', color: '#1890ff' }} />
                        Quản lý hiệu suất làm việc
                    </Title>
                    <Text type="secondary" style={{ fontSize: '16px' }}>
                        Quản lý công việc KPI và theo dõi giao việc cho nhân viên
                    </Text>
                </div>

                <Tabs
                    defaultActiveKey="masters"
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
                            key: "masters",
                            label: (
                                <Space>
                                    <SettingOutlined />
                                    Danh sách công việc KPI
                                </Space>
                            ),
                            children: (
                                <Card style={{ borderRadius: '12px', border: '1px solid #e8e8e8' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                        <div>
                                            <Title level={3} style={{ margin: 0 }}>
                                                <FileTextOutlined style={{ marginRight: '8px', color: '#52c41a' }} />
                                                Quản lý công việc KPI
                                            </Title>
                                            <Text type="secondary">Tạo và quản lý các loại công việc KPI</Text>
                                        </div>
                                        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal("master", "add")}>
                                            Tạo công việc mới
                                        </Button>
                                    </div>

                                    {/* Search and Filter for Masters */}
                                    <Card 
                                        style={{ 
                                            background: '#fafafa',
                                            border: '1px solid #e8e8e8',
                                            borderRadius: '8px',
                                            marginBottom: '20px'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                <FilterOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                                <Text strong>Bộ lọc và tìm kiếm</Text>
                                            </div>
                                            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                                <Select
                                                    allowClear
                                                    placeholder="Loại công việc"
                                                    style={{ width: '150px' }}
                                                    value={masterTypeFilter}
                                                    onChange={(value) => handleMasterFilterChange('type', value)}
                                                    options={TYPE_OPTIONS}
                                                />
                                                <Select
                                                    allowClear
                                                    placeholder="Phương pháp"
                                                    style={{ width: '120px' }}
                                                    value={masterScoringTypeFilter}
                                                    onChange={(value) => handleMasterFilterChange('scoringType', value)}
                                                    options={SCORING_TYPE_OPTIONS}
                                                />
                                                <Select
                                                    allowClear
                                                    placeholder="Trạng thái"
                                                    style={{ width: '130px' }}
                                                    value={masterStatusFilter}
                                                    onChange={(value) => handleMasterFilterChange('status', value)}
                                                    options={STATUS_OPTIONS}
                                                />
                                                <Search
                                                    placeholder="Tìm kiếm công việc"
                                                    allowClear
                                                    enterButton={<SearchOutlined />}
                                                    onSearch={handleMasterSearch}
                                                    value={masterSearchValue}
                                                    onChange={(e) => setMasterSearchValue(e.target.value)}
                                                    style={{ width: '300px' }}
                                                />
                                            </div>
                                        </div>
                                    </Card>

                                    {/* Statistics for Masters */}
                                    <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Tổng công việc"
                                                    value={masterStats.total}
                                                    valueStyle={{ color: '#1890ff' }}
                                                    prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Đang hoạt động"
                                                    value={masterStats.active}
                                                    valueStyle={{ color: '#52c41a' }}
                                                    prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Không hoạt động"
                                                    value={masterStats.inactive}
                                                    valueStyle={{ color: '#ff4d4f' }}
                                                    prefix={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Loại KPI"
                                                    value={masterStats.kpiCount}
                                                    valueStyle={{ color: '#722ed1' }}
                                                    prefix={<BarChartOutlined style={{ color: '#722ed1' }} />}
                                                />
                                            </Card>
                                        </Col>
                                    </Row>

                                    {selectedMasterRowKeys.length > 0 && (
                                        <Card style={{ marginBottom: '16px', border: '1px solid #ff4d4f', backgroundColor: '#fff2f0' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <Space>
                                                    <Badge count={selectedMasterRowKeys.length} style={{ backgroundColor: '#ff4d4f' }} />
                                                    <Text strong style={{ color: '#ff4d4f' }}>Đã chọn {selectedMasterRowKeys.length} công việc</Text>
                                                </Space>
                                                <Popconfirm
                                                    title="Xóa các công việc đã chọn"
                                                    description={`Bạn có chắc chắn muốn xóa ${selectedMasterRowKeys.length} công việc đã chọn?`}
                                                    onConfirm={handleBulkDeleteMasters}
                                                    okText="Xóa tất cả"
                                                    cancelText="Hủy"
                                                    icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
                                                >
                                                    <Button danger icon={<DeleteOutlined />}>Xóa đã chọn</Button>
                                                </Popconfirm>
                                            </div>
                                        </Card>
                                    )}

                                    <Table
                                        rowSelection={masterRowSelection}
                                        columns={masterColumns}
                                        dataSource={filteredTaskMasters}
                                        rowKey="id"
                                        bordered
                                        pagination={{
                                            pageSize: 10,
                                            showQuickJumper: true,
                                            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} công việc`,
                                            showSizeChanger: true,
                                        }}
                                        loading={loading}
                                        scroll={{ x: 1000 }}
                                    />
                                </Card>
                            )
                        },
                        {
                            key: "assignments",
                            label: (
                                <Space>
                                    <TeamOutlined />
                                    Danh sách giao việc
                                </Space>
                            ),
                            children: (
                                <Card style={{ borderRadius: '12px', border: '1px solid #e8e8e8' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                        <div>
                                            <Title level={3} style={{ margin: 0 }}>
                                                <UserOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                                                Quản lý giao việc
                                            </Title>
                                            <Text type="secondary">Theo dõi các công việc được giao cho nhân viên</Text>
                                        </div>
                                        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal("assignment", "add")}>
                                            Giao việc mới
                                        </Button>
                                    </div>

                                    {/* Filter for Assignments - Chỉ lọc phòng ban */}
                                    <Card 
                                        style={{ 
                                            background: '#fafafa',
                                            border: '1px solid #e8e8e8',
                                            borderRadius: '8px',
                                            marginBottom: '20px'
                                        }}
                                    >
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center' }}>
                                                <FilterOutlined style={{ marginRight: '8px', color: '#8c8c8c' }} />
                                                <Text strong>Lọc theo phòng ban</Text>
                                            </div>
                                            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                                <Select
                                                    allowClear
                                                    placeholder="Chọn phòng ban"
                                                    style={{ width: '200px' }}
                                                    value={assignmentDepartmentFilter}
                                                    onChange={(value) => handleAssignmentFilterChange('department', value)}
                                                    showSearch
                                                    optionFilterProp="children"
                                                >
                                                    {departments.map(dept => (
                                                        <Select.Option key={dept.id} value={dept.id}>
                                                            {dept.name}
                                                        </Select.Option>
                                                    ))}
                                                </Select>
                                            </div>
                                        </div>
                                    </Card>

                                    {/* Statistics for Assignments */}
                                    <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Tổng giao việc"
                                                    value={assignmentStats.total}
                                                    valueStyle={{ color: '#1890ff' }}
                                                    prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Đã giao"
                                                    value={assignmentStats.assigned}
                                                    valueStyle={{ color: '#faad14' }}
                                                    prefix={<CalendarOutlined style={{ color: '#faad14' }} />}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Hoàn thành"
                                                    value={assignmentStats.completed}
                                                    valueStyle={{ color: '#52c41a' }}
                                                    prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                                                />
                                            </Card>
                                        </Col>
                                        <Col xs={24} sm={6}>
                                            <Card style={{ borderRadius: '8px', textAlign: 'center' }}>
                                                <Statistic
                                                    title="Có kết quả"
                                                    value={assignmentStats.hasActualValue}
                                                    valueStyle={{ color: '#722ed1' }}
                                                    prefix={<AimOutlined style={{ color: '#722ed1' }} />}
                                                />
                                            </Card>
                                        </Col>
                                    </Row>

                                    {selectedAssignmentRowKeys.length > 0 && (
                                        <Card style={{ marginBottom: '16px', border: '1px solid #ff4d4f', backgroundColor: '#fff2f0' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <Space>
                                                    <Badge count={selectedAssignmentRowKeys.length} style={{ backgroundColor: '#ff4d4f' }} />
                                                    <Text strong style={{ color: '#ff4d4f' }}>Đã chọn {selectedAssignmentRowKeys.length} giao việc</Text>
                                                </Space>
                                                <Popconfirm
                                                    title="Xóa các giao việc đã chọn"
                                                    description={`Bạn có chắc chắn muốn xóa ${selectedAssignmentRowKeys.length} giao việc đã chọn?`}
                                                    onConfirm={handleBulkDeleteAssignments}
                                                    okText="Xóa tất cả"
                                                    cancelText="Hủy"
                                                    icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
                                                >
                                                    <Button danger icon={<DeleteOutlined />}>Xóa đã chọn</Button>
                                                </Popconfirm>
                                            </div>
                                        </Card>
                                    )}

                                    <Table
                                        rowSelection={assignmentRowSelection}
                                        columns={assignmentColumns}
                                        dataSource={filteredTaskAssignments}
                                        rowKey="id"
                                        bordered
                                        pagination={{
                                            pageSize: 10,
                                            showQuickJumper: true,
                                            showTotal: (total, range) => `${range[0]}-${range[1]} của ${total} giao việc`,
                                            showSizeChanger: true,
                                        }}
                                        loading={assignmentLoading}
                                        scroll={{ x: 1000 }}
                                    />
                                </Card>
                            )
                        }
                    ]}
                />
            </div>

            {/* Modal */}
            <Modal
                title={<Space><FileTextOutlined style={{ color: '#1890ff' }} />{getModalTitle()}</Space>}
                open={modalOpen}
                onCancel={closeModal}
                footer={getModalFooter()}
                width={700}
                destroyOnClose
                centered
                style={{ top: 0 }}
                styles={{
                    body: {
                        maxHeight: "70vh",
                        overflowY: "auto",
                        overflowX: "hidden",
                        padding: "16px"
                    }
                }}
                zIndex={1000}
            >
                {modalType === "master" ? renderMasterForm() : renderAssignmentForm()}
            </Modal>

            {/* Employee Selector Modal */}
            <EmployeeSelectorModal
                open={employeeSelectorOpen}
                onClose={() => setEmployeeSelectorOpen(false)}
                onSelect={handleEmployeeSelect}
            />
        </div>
    );
};

export default PerformanceReview;