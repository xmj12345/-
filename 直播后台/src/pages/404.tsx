import React from "react";
import {Button, Result} from "antd";
import {createStyles} from "antd-style";
import {history} from "umi";
import Body from "@/components/body";

const useStyles = createStyles((): any => {
    return {
        body: {
            width: "100%",
            height: "100vh",
            paddingTop: "10vh",
        },
    };
});

export default () => {
    const {styles: {body}} = useStyles();
    return (
        <Body className={body}>
            <Result
                status="404"
                title="404"
                subTitle="对不起, 您访问的页面不存在."
                extra={<Button type="primary" onClick={() => {
                    history?.push("/");
                }}>返回首页</Button>}
            />
        </Body>
    );
};