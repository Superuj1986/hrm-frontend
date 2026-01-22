

import {Modal, Table, Input, Button} from "antd";
import { useEffect, useState } from "react";
import axios from "axios";
const { Search } = Input;

const EmployeeSelectorModal = ({ open, onClose, onSelect }) => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dataLoaded, setDataLoaded] = useState(false);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:8080/api/employees");
            setEmployees(res.data || []);
            setDataLoaded(true);
        } catch (error) {
            console.error("Không thể tải danh sách nhân viên", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open && !dataLoaded) {
            fetchEmployees();
        }
    }, [open, dataLoaded]);

    const handleSearch = async (value) => {
        try {
            const res = await axios.get(
                `http://localhost:8080/api/employees/search?q=${value}`
            );
            setEmployees(res.data || []);
        } catch (error) {
            console.error("Không thể tìm kiếm nhân viên", error);
        }
    };

    const columns = [
        { title: "Họ tên", dataIndex: "name", key: "name" },
        { title: "Email", dataIndex: "email", key: "email" },
        { title: "Phòng ban", dataIndex: "departmentName", key: "departmentName" },
        {
            title: "Chọn",
            key: "select",
            render: (_, record) => (
                <Button type="link" onClick={() => onSelect(record.id, record.name, {
                    id: record.departmentId,
                    name: record.departmentName
                })}>
                    Chọn
                </Button>
            ),
        },
    ];

    return (
        <Modal
            title="Chọn nhân viên"
            open={open}
            onCancel={onClose}
            footer={null}
            width={800}
            className="employee-modal"
            style={{
                top: '5vh',
                maxHeight: '90vh'
            }}
            styles={{
                body: {
                    maxHeight: "calc(90vh - 120px)",
                    overflowY: "auto",
                    overflowX: "hidden",
                    padding: "16px"
                }
            }}
            zIndex={1100}
        >
            <Search
                placeholder="Tìm kiếm nhân viên"
                allowClear
                enterButton
                onSearch={handleSearch}
                className="mb-4"
            />
            <Table
                columns={columns}
                dataSource={employees}
                rowKey="id"
                loading={loading}
                pagination={{ pageSize: 10 }}
                scroll={{ y: "calc(90vh - 200px)" }}
            />
        </Modal>
    );
};

export default EmployeeSelectorModal;