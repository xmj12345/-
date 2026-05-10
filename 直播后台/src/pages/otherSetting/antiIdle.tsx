import React, {useEffect, useState} from 'react';
import Body from "@/components/body";
import {Form, Input, Switch, Button, Divider, message, Radio} from 'antd';
import {getAntiIdleRule, setAntiIdleRule} from "@/service/otherSetting/antiIdle";

export default (): React.ReactNode => {
    const [pointEnabled, setPointEnabled] = useState(true);
    const [form] = Form.useForm();

    const getRule = async()=>{
        await getAntiIdleRule({
            onSuccess: (res) => {
                form.setFieldsValue({
                    isOpen:res?.data?.isOpen,
                    hangUpTime:res?.data?.hangUpTime,
                    maxTime:res?.data?.maxTime,
                    closeWindowTime:res?.data?.closeWindowTime,
                    question:res?.data?.questionConfigList?.[0]?.question,
                    answer1:res?.data?.questionConfigList?.[0]?.answer1,
                    answer2:res?.data?.questionConfigList?.[0]?.answer2,
                    id:res?.data?.questionConfigList?.[0]?.id,
                });
                setPointEnabled(res?.data?.isOpen);
                form.setFieldValue("options", res?.data?.isOpen);
            },
            onFail: (err) => {
                message?.error(err?.msg);
            },
        });
    }

    useEffect(() => {
        getRule().then()
    }, []);

    const handleSave = () => {
        form.validateFields().then (async(values:any) => {
            console.log(values)
            const data = {
                question:values?.question,
                answer1:values?.answer1,
                answer2:2,
                isValid:1,
                id:values?.id,
            }
            await setAntiIdleRule({
                body: {
                    isOpen:pointEnabled,
                    hangUpTime:values?.hangUpTime,
                    maxTime:values?.maxTime,
                    closeWindowTime:values?.closeWindowTime,
                    questionConfigList:[data]

                },
                onSuccess: (res) => {
                    message?.success(res?.msg)
                    getRule()
                },
                onFail: (err) => {
                    message?.error(err?.msg);
                },
            })
        });
    };

    return (
        <Body >
            <div style={{ display: 'flex', flexDirection: 'column',height:"calc(100vh - 150px)" ,backgroundColor:"#fff",padding:"10px",borderRadius:"5px"}}>
                <div style={{ flex: 1 }}>
                    <Form
                        form={form}
                        layout="vertical"

                    >
                        <div style={{ display: 'flex', alignItems: 'center',marginTop:"20px"}}>
                            <span style={{ marginRight: 8 }}>防挂机功能</span>
                            <Form.Item name="options" valuePropName="checked" noStyle>
                                <Switch
                                    checkedChildren="开启"
                                    unCheckedChildren="关闭"
                                    onChange={setPointEnabled}
                                />
                            </Form.Item>
                        </div>

                        {pointEnabled && (
                            <>
                                <Divider />
                                <Form.Item name="id" hidden>
                                    <Input  />
                                </Form.Item>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 16 }}>
                                    <span>屏幕无动作超过</span>
                                    <Form.Item name="hangUpTime" noStyle rules={[{ required: true, message: '请输入数字' }]}>
                                        <Input style={{ width: 100 }} placeholder="请输入数字" />
                                    </Form.Item>
                                    <span>秒弹出校验，校验时长最多</span>
                                    <Form.Item name="maxTime" noStyle rules={[{ required: true, message: '请输入数字' }]}>
                                        <Input style={{ width: 100 }} placeholder="请输入数字" />
                                    </Form.Item>
                                    <span>秒，校验完成后</span>
                                    <Form.Item name="closeWindowTime" noStyle rules={[{ required: true, message: '请输入数字' }]}>
                                        <Input style={{ width: 100 }} placeholder="请输入数字" />
                                    </Form.Item>
                                    <span>秒关闭校验窗口。</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span>默认校验内容为</span>
                                    <Form.Item name="question" noStyle rules={[{ required: true, message: '请输入内容' }]}>
                                        <Input style={{ width: 500 }} placeholder="请输入内容" />
                                    </Form.Item>
                                    <span>的判断题，答案为</span>
                                    <Form.Item name="answer1" noStyle>
                                        <Radio.Group>
                                            <Radio value="1">是</Radio>
                                            <Radio value="0">否</Radio>
                                        </Radio.Group>
                                    </Form.Item>
                                </div>
                            </>
                        )}
                    </Form>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <Button type="primary" onClick={handleSave} >
                        保存
                    </Button>
                </div>
            </div>
        </Body>
    );
};