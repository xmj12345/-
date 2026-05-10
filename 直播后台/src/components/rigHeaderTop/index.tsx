import { App, Avatar, Col, Form, Input, Modal, Popover, Row } from "antd";
import useStyles from "./index_css";
import { deleteHeader } from "@/util/auth";
import {Icon, Title} from "@/components";
import { Big, Login, XiuGai } from "@/components/icon";
import { history } from "umi";
import {useEffect, useState} from "react";
import {UserOutlined} from "@ant-design/icons";
import {updatePassword} from "@/service/menuAuth/user";

export default ({ isDark, onToggleTheme }: { isDark: boolean; onToggleTheme: () => void }) => {
    const { styles } = useStyles();
    const { message } = App.useApp();
    const [toolTipTitle, setToolTipTitle] = useState(isDark ? '暗色模式' : '亮色模式');
    const [userInfo, setUserInfo] = useState<any>();


    const toggleTheme = () => {
        onToggleTheme();
        setToolTipTitle(isDark ? '亮色模式' : '暗色模式');
    };
    useEffect(() => {
        setUserInfo(JSON.parse(localStorage.getItem('user')as any))
    }, []);




    return (
        <div>
            {/*<Tooltip title={toolTipTitle}>*/}
            {/*    <Icon*/}
            {/*        type={isDark ? Dark : Light}*/}
            {/*        className={styles?.icon}*/}
            {/*        onClick={toggleTheme}*/}
            {/*        style={{ color: isDark ? '#fff' : '#000' }} // 动态设置图标颜色*/}
            {/*    />*/}
            {/*</Tooltip>*/}
            <Popover
                className={styles?.profile}
                styles={{ body: { padding: 0 } }}
                autoAdjustOverflow={false}
                placement="bottomRight"
                content={
                    <div style={{ width: "210px" }}>
                        <Row className={styles?.content_top}>
                            <Col span={6}>
                                <Avatar className={styles?.ava} icon={<UserOutlined />}/>
                            </Col>
                            <Col span={16} className={styles?.top_text}>
                                <div className={styles?.innerText} style={{color:"#fff"}}>{userInfo?.nickName}</div>
                            </Col>
                        </Row>
                        <ul className={styles?.menu}>


                            <li
                                className={styles?.menuItem}
                                style={{color:isDark ? "#fff" : "#000"}}
                                onClick={() => {
                                    deleteHeader();
                                    message?.success("退出登录成功");
                                    history?.push("/login");
                                }}
                            >

                                <div>
                                    <Icon type={Login} className={styles?.iconSize} />
                                    退出登录
                                </div>
                                <Icon type={Big}></Icon>
                            </li>
                        </ul>

                    </div>
                }
            >
                <div className={styles?.pop}>
                    <Avatar className={styles?.img} icon={<UserOutlined />} />
                    <span className={styles?.nickname} style={{ color: isDark ? '#fff' : '#fff' }}>
                        {userInfo?.nickName}
                    </span>
                </div>
            </Popover>


        </div>
    );
};
