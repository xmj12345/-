import { createStyles } from "antd-style";

const useStyles = createStyles(({ css, token }) => ({
    tabs: css`
        .ant-tabs-nav {
            margin: 0 !important;
            background-color: ${token.colorBgContainer};
            border-bottom: 1px solid ${token.colorBorderSecondary};
        }
        .ant-tabs-tab {
            color: ${token.colorText};
            &:hover {
                color: ${token.colorPrimary};
            }
        }
        .ant-tabs-tab-active {
            .ant-tabs-tab-btn {
                color: ${token.colorPrimary} !important;
            }
        }
    `
}));

export default useStyles;
