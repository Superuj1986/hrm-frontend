
import React, { useState, useContext } from "react";
import { Button, Checkbox, Form, Input } from "antd";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { toast } from "react-toastify";
import {AuthContext} from "../context/AuthContext.jsx";
const Login = () => {
    const { login, setToken } = useContext(AuthContext);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const response = await axios.post("http://localhost:8080/auth/login", values, {
                headers: { "Content-Type": "application/json" },
            });

            if (response.data && response.data.token) {
                // Set token first
                setToken(response.data.token);
                localStorage.setItem("token", response.data.token);
                
                // Then verify token to get user info
                try {
                    const userResponse = await axios.get("http://localhost:8080/auth/verify", {
                        headers: { Authorization: `Bearer ${response.data.token}` }
                    });
                    
                    if (userResponse.data) {
                        console.log("User data from login:", userResponse.data);
                        login(response.data.token, userResponse.data);
                        toast.success("Đăng nhập thành công!");
                        navigate("/");
                    } else {
                        toast.error("Không thể lấy thông tin người dùng!");
                    }
                } catch (verifyError) {
                    console.error("Token verification failed:", verifyError);
                    toast.error("Xác thực token thất bại!");
                }
            } else {
                toast.error("Đăng nhập thất bại!");
            }
        } catch (error) {
            toast.error(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-blue-200 to-blue-400">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-2xl font-bold text-center mb-2">
                    Chào Mừng Bạn Quay Trở Lại
                </h2>
                <p className="text-center text-gray-500 mb-6">
                    Đăng nhập vào hệ thống HRM
                </p>

                <Form
                    name="login"
                    initialValues={{ remember: true }}
                    onFinish={onFinish}
                    layout="vertical"
                >
                    <Form.Item
                        name="email"
                        rules={[{ required: true, message: "Vui lòng nhập email!" }]}
                    >
                        <Input
                            prefix={<UserOutlined />}
                            placeholder="Nhập email của bạn"
                            size="large"
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined />}
                            placeholder="Nhập mật khẩu của bạn"
                            size="large"
                        />
                    </Form.Item>

                    <Form.Item name="remember">
                        <Checkbox value="unchecked">Ghi nhớ đăng nhập</Checkbox>
                    </Form.Item>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            className="w-full"
                            size="large"
                            loading={loading}
                        >
                            Đăng nhập
                        </Button>
                    </Form.Item>
                </Form>
            </div>
        </div>
    );
};

export default Login;