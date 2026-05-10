import React, {useState} from "react";
import {App, Button, Checkbox, Col, Form, Input, Row, Tabs} from "antd";
import defaultSetting from "../../../config/defaultSetting";
import {Body} from "@/components";
import {history} from "umi";
import useStyles from "./index_css";
import request from 'umi-request';
import {setLoginToken} from "@/util/auth";

export default () => {
    /**
     * 样式表
     */
    const {styles} = useStyles();
    const {message} = App.useApp();
    /**
     * 密码登录
     * @param values 登录表单
     * @param pwdLoginBtnLoading 登录按钮loading
     */
    const [pwdLoginBtnLoading, setPwdLoginBtnLoading] = useState(false);
    /**
     * 登录处理
     */
    const loginOnFinish = async (values: any) => {
        const {username, password} = values;
        // 编码用户名和密码以处理特殊字符
        const usernameValue = encodeURIComponent(username);
        const passwordValue = encodeURIComponent(password);
        // 将参数拼接在URL后面
        const url = `${defaultSetting?.gateway}/login?username=${usernameValue}&password=${passwordValue}`;

        setPwdLoginBtnLoading(true);
        try {
            const response = await request.post(url, {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                getResponse: true  // 关键：获取完整响应对象
            })

            // 正确的响应结构访问方式
            const responseData = response.data;
            console.log(responseData)
            if (responseData?.code === 200) {
                message?.success(responseData?.msg);
                history.push("/");
                // 获取Authorization头的正确方式
                const token = responseData?.data?.token

                if (token) {
                    setLoginToken(token);
                    localStorage.setItem("user", JSON.stringify(responseData?.data));
                }
            } else {
                message?.error(responseData?.msg || '登录失败');
            }
        } catch (error) {
            console.log(error)
            history.push("/login");
            message?.error('登录请求失败');
        } finally {
            setPwdLoginBtnLoading(false);
        }
    }

    return (
        <Body className={styles?.body} loading={false} space={false}>

            <Row className={styles?.main}>
                <Col span={8} className={styles?.left}>
                    <div className={styles?.form}>
                        <div className={styles?.logoContainer}>
                            <div style={{lineHeight:"30px",fontSize:"46px",fontWeight:600,marginBottom:"30px",marginLeft:"42px",marginTop:"50px"}}>登录到</div>
                            <div style={{lineHeight:"30px",fontSize:"40px",fontWeight:600,marginLeft:"42px"}}>诺粉直播平台</div>
                        </div>
                        <div className={styles?.login}>
                            <Tabs rootClassName={styles?.tab} defaultActiveKey="1" items={[
                                {
                                    key: '1',
                                    label: '密码登录',
                                    forceRender: true,
                                    children:
                                        <Form name="pwd_login" onFinish={loginOnFinish}>
                                        <Form.Item name="username" className={styles?.item}
                                                   rules={[{required: true, message: '请输入账号'}]}>
                                            <Input allowClear placeholder="请输入账号" className={styles?.input}/>
                                        </Form.Item>
                                        <Form.Item name="password" className={styles?.item}
                                                   rules={[{required: true, message: '请输入密码'}]}>
                                            <Input.Password placeholder="请输入密码" className={styles?.input}/>
                                        </Form.Item>
                                        <Form.Item>
                                            <Checkbox className={styles?.leftBtn} defaultChecked>下次自动登录</Checkbox>
                                        </Form.Item>
                                        <Form.Item>
                                            <Button type="primary" htmlType="submit" block className={styles?.btn}
                                                    loading={pwdLoginBtnLoading}>
                                                登录
                                            </Button>
                                        </Form.Item>
                                    </Form>
                                },

                            ]}/>

                        </div>
                    </div>
                </Col>
                {/*<Col span={12} className={styles?.right}> </Col>*/}
            </Row>
        </Body>
    );
};

