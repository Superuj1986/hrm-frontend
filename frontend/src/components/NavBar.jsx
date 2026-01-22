import React, { useContext, useState } from "react";
import { UserOutlined, MenuOutlined } from "@ant-design/icons";
import { AuthContext } from "../context/AuthContext";
import UserProfile from "./UserProfile";
import NotificationBell from "./NotificationBell";

const NavBar = () => {
    const { user } = useContext(AuthContext);
    const [profileOpen, setProfileOpen] = useState(false);

    const handleMenuClick = () => {
        setProfileOpen(true);
    };

    return (
        <>
            <div className="flex justify-between items-center w-full">
                <div className="flex items-center space-x-3">
                    <span className="text-lg font-semibold text-gray-700">
                        Hệ thống Quản lý Nhân sự
                    </span>
                </div>

                <div className="flex items-center space-x-4">
                    <NotificationBell />
                    <div className="flex items-center space-x-2">
                        <UserOutlined className="text-gray-600"/>
                        <span className="font-medium text-gray-700">
                            {user ? (user.username || user.email || "User") : "Tuấn Long"}
                        </span>
                        <button
                            className="p-2 rounded hover:bg-gray-100 transition-colors duration-200"
                            onClick={handleMenuClick}
                            title="Thông tin cá nhân"
                        >
                            <MenuOutlined className="text-gray-600" />
                        </button>
                    </div>
                </div>
            </div>

            <UserProfile 
                open={profileOpen} 
                onClose={() => setProfileOpen(false)} 
            />
        </>
    );
};

export default NavBar;