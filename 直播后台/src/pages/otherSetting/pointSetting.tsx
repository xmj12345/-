import React, {useEffect, useState} from 'react';
import Body from "@/components/body";
import {Form, Input, Switch, Button, Divider, message} from 'antd';
import {getPointRule, setPointRule} from "@/service/otherSetting/pointSetting";

export default (): React.ReactNode => {
    const [pointEnabled, setPointEnabled] = useState(true);
    const [livePointEnabled, setLivePointEnabled] = useState(true);
    const [form] = Form.useForm();

    const [ruleData, setRuleData] = useState<any>({});

    const getRule = async()=>{
       await getPointRule({
            onSuccess: (res) => {
                form.setFieldsValue(res?.data?.livePointConfigDetail || {});
                setPointEnabled(res?.data?.isOpen);
                form.setFieldValue("options", res?.data?.isOpen);
                setLivePointEnabled(res?.data?.livePointConfigDetail?.isOpen !== false);
                setRuleData(res.data?.recordPointConfigDetail || {});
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
            console.log('保存数据:', values);
            // 这里可以添加保存逻辑
            await setPointRule({
                body: {
                    isOpen:pointEnabled,
                    livePointConfigDetail:values,
                    recordPointConfigDetail:ruleData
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
                            <span style={{ marginRight: 8 }}>积分功能</span>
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
                                <Form.Item label="积分获取途径">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Form.Item name="isOpen" valuePropName="checked" noStyle>
                                            <Switch  
                                                checkedChildren="开启"
                                                unCheckedChildren="关闭"
                                                onChange={setLivePointEnabled}
                                            />
                                        </Form.Item>
                                        <span>直播：每观看</span>
                                        <Form.Item 
                                            name="min" 
                                            noStyle 
                                            rules={[{ required: livePointEnabled, message: '请输入观看分钟数' }]}
                                        >
                                            <Input 
                                                style={{ width: 100 }} 
                                                placeholder="请输入数字" 
                                                disabled={!livePointEnabled}
                                            />
                                        </Form.Item>
                                        <span>分钟，获得</span>
                                        <Form.Item 
                                            name="point" 
                                            noStyle 
                                            rules={[{ required: livePointEnabled, message: '请输入获得积分' }]}
                                        >
                                            <Input 
                                                style={{ width: 100 }} 
                                                placeholder="请输入数字" 
                                                disabled={!livePointEnabled}
                                            />
                                        </Form.Item>
                                        <span>积分，为邀请人贡献</span>
                                        <Form.Item name="invitePoint" noStyle rules={[{ required: livePointEnabled, message: '请输入邀请积分' }]}>
                                            <Input style={{ width: 100 }} placeholder="请输入"  disabled={!livePointEnabled} />
                                        </Form.Item>
                                        <span>积分。</span>
                                    </div>
                                </Form.Item>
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