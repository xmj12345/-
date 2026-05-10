import {createStyles} from "antd-style";
import defaultSetting from "../../../config/defaultSetting";

const useStyles = createStyles(({css}): any => {
    return {
        body: {
            padding: "0px",
            backgroundColor: "white",
             backgroundImage: "url(" + (defaultSetting?.basePath || "/") + "logo2.jpg)",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            backgroundPosition: "center",
            height: "100vh "

        },
        main: css`
            height: 100vh;
            width: 100%;
            user-select: none;
        `,
        left: {
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
        },
        form: css`
            width: 500px;
            height: 600px;
            margin: 50px 50px;
            margin-left: 200px !important;
            background-color: rgba(255, 255, 255, 0.8);
            
        `,
        logo: css`
            width: 150px;
            cursor: pointer;
        `,
        login: css`
            padding: 40px 50px;
            width: 400px;
            margin: auto;
        `,
        tab: css`
            
            .ant-tabs-tab-btn {
                font-size: 15px;
                font-weight: bold;
                color: #979797;
            }

            .ant-tabs-ink-bar {
                height: 5px !important;
                border-radius: 5px;
                width: 35px !important;
            }

            .ant-tabs-ink-bar-animated {
                transition: width 0.1s, left 0.1s, right 0.1s !important;
            }

            .ant-tabs-tabpane {
                margin-top: 15px;
            }

            .ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn {
                font-size: 17px;
            }

            .ant-tabs-nav {
                height: 50px;
            }

            .ant-tabs-nav::before {
                border-bottom: none;
            }
        `,
        input: css`
            height: 50px;
            font-size: 14px;
            background: rgb(255, 255, 255);
            border: medium;
            border-radius: 8px;
            box-shadow: rgba(0, 0, 0, 0.05) 0 7px 25px 0;
            padding: 0 20px;

            input::placeholder {
                color: darkgray;
            }
        `,
        item: css`
            height: 55px;
        `,
        btn: css`
            height: 45px;
            border-radius: 6px;
            font-size: 15px;
            box-shadow: rgba(79, 122, 253, 0.5) 0 6px 27px 0;
        `,
        leftBtn: {
            float: "left",
            color: "rgba(0, 0, 0, 0.35)"
        },

    };
});
export default useStyles;
