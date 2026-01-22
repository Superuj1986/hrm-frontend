import { Modal, Form, Input, Select, DatePicker, Spin } from "antd";
import { useEffect, useState } from "react";
import axios from "axios";
import dayjs from "dayjs";
const { Option } = Select;

const EmployeeFormModal = ({ employeeId, open, onClose, onSaved }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [initialValues, setInitialValues] = useState({});
    const [departments, setDepartments] = useState([]);
    const [positions, setPositions] = useState([]);
    const [filteredPositions, setFilteredPositions] = useState([]);
    const [selectedDepartmentId, setSelectedDepartmentId] = useState(null);

    // Fetch departments and positions when modal opens
    useEffect(() => {
        if (open) {
            fetchDepartments();
            fetchPositions();
        }
    }, [open]);

    const fetchDepartments = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/employees/departments');
            setDepartments(response.data || []);
        } catch (error) {
            console.error('Error fetching departments:', error);
        }
    };

    const fetchPositions = async () => {
        try {
            const response = await axios.get('http://localhost:8080/api/employees/positions');
            setPositions(response.data || []);
        } catch (error) {
            console.error('Error fetching positions:', error);
        }
    };

    // Handle department change
    const handleDepartmentChange = async (departmentId) => {
        setSelectedDepartmentId(departmentId);
        form.setFieldValue('positionId', null); // Reset position when department changes
        
        if (departmentId) {
            try {
                const response = await axios.get(`http://localhost:8080/api/employees/positions/by-department/${departmentId}`);
                setFilteredPositions(response.data || []);
            } catch (error) {
                console.error('Error fetching positions by department:', error);
                setFilteredPositions([]);
            }
        } else {
            setFilteredPositions(positions);
        }
    };

    useEffect(() => {
        console.log('EmployeeFormModal useEffect triggered:', { employeeId, open });
        if (employeeId && open) {
            console.log('Fetching employee data for ID:', employeeId);
            setLoading(true);
            axios
                .get(`http://localhost:8080/api/employees/${employeeId}`)
                .then((res) => {
                    const data = res.data;
                    const employeeData = data.employee || data;
                    const formData = {
                        name: employeeData.name,
                        dob: employeeData.dob ? dayjs(employeeData.dob) : null,
                        gender: employeeData.gender,
                        email: employeeData.email,
                        phone: employeeData.phone,
                        address: employeeData.address,
                        status: employeeData.status,
                        departmentId: employeeData.departmentId,
                        positionId: employeeData.positionId,
                    };
                    setInitialValues(formData);
                    setSelectedDepartmentId(employeeData.departmentId);
                    
                    // Load positions for the selected department
                    if (employeeData.departmentId) {
                        handleDepartmentChange(employeeData.departmentId);
                    }
                    
                    setTimeout(() => {
                        form.setFieldsValue(formData);
                    }, 100);
                })
                .catch((err) => {
                    console.error('Error fetching employee:', err);
                })
                .finally(() => setLoading(false));
        } else if (open) {
            setInitialValues({});
            setSelectedDepartmentId(null);
            setFilteredPositions(positions);
            form.resetFields();
        }
    }, [employeeId, open, form]);

    useEffect(() => {
        if (!open) {
            form.resetFields();
        }
    }, [open, form]);

    useEffect(() => {
        if (open) {
            const subscription = form.getFieldsValue();
            console.log('Current form values:', subscription);
        }
    }, [form, open]);

    const handleSave = () => {
        form.validateFields().then((values) => {
            const payload = {
                ...values,
                dob: values.dob ? values.dob.format("YYYY-MM-DD") : null,
            };

            console.log('Saving employee with payload:', payload); // Debug log

            const request = employeeId
                ? axios.put(`http://localhost:8080/api/employees/${employeeId}`, payload)
                : axios.post("http://localhost:8080/api/employees", payload);

            request
                .then((res) => {
                    onSaved(res.data);
                    onClose();
                })
                .catch((err) => {
                    console.error('Save failed:', err);
                });
        }).catch((errorInfo) => {
            console.log('Validation failed:', errorInfo);
        });
    };

    return (
        <Modal
            title={employeeId ? "Chỉnh sửa nhân viên" : "Thêm nhân viên"}
            open={open}
            onCancel={() => {
                form.resetFields();
                onClose();
            }}
            onOk={handleSave}
            okText="Lưu"
            cancelText="Hủy"
            centered
            destroyOnHidden={true}
            styles={{
                body: {
                    maxHeight: "76vh",
                    overflowY: "auto",
                },
            }}
        >
            <Form form={form} layout="vertical" initialValues={initialValues}>
                {loading ? (
                    <div className="flex justify-center py-10">
                        <Spin />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Form.Item name="name" label="Tên" rules={[{ required: true, message: "Vui lòng nhập tên" }]}>
                            <Input />
                        </Form.Item>
                        <Form.Item name="dob" label="Ngày sinh">
                            <DatePicker format="YYYY-MM-DD" className="w-full" />
                        </Form.Item>
                        <Form.Item name="gender" label="Giới tính">
                            <Select>
                                <Option value="male">Nam</Option>
                                <Option value="female">Nữ</Option>
                                <Option value="other">Khác</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="email" label="Email">
                            <Input />
                        </Form.Item>
                        <Form.Item name="phone" label="Số điện thoại">
                            <Input />
                        </Form.Item>
                        <Form.Item name="address" label="Địa chỉ" className="md:col-span-2">
                            <Input />
                        </Form.Item>
                        <Form.Item name="status" label="Trạng thái">
                            <Select>
                                <Option value="intern">Đang thực tập</Option>
                                <Option value="active">Là nhân viên chính thức</Option>
                                <Option value="inactive">Đã nghỉ làm</Option>
                            </Select>
                        </Form.Item>
                        <Form.Item name="departmentId" label="Phòng ban">
                            <Select 
                                allowClear
                                placeholder="Chọn phòng ban"
                                onChange={handleDepartmentChange}
                            >
                                {departments.map((d) => (
                                    <Option key={d.id} value={d.id}>
                                        {d.name}
                                    </Option>
                                ))}
                            </Select>
                        </Form.Item>
                        <Form.Item name="positionId" label="Vị trí">
                            <Select 
                                allowClear
                                placeholder={selectedDepartmentId ? "Chọn vị trí" : "Vui lòng chọn phòng ban trước"}
                                disabled={!selectedDepartmentId}
                            >
                                {filteredPositions.map((p) => (
                                    <Option key={p.id} value={p.id}>
                                        {p.name}
                                    </Option>
                                ))}
                            </Select>
                        </Form.Item>
                    </div>
                )}
            </Form>
        </Modal>
    );
};

export default EmployeeFormModal;
