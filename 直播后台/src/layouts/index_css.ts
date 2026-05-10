import {createStyles} from "antd-style";

const useStyles = createStyles((): any => {
    return {
        body: {
            height: '100vh',
        },
        collapsed: {
            fontSize: '16px',
            width: 64,
            height: 64,
        },
        headerRight: {
            display: 'flex',
            justifyContent: 'space-between',
        },
        selectRoute:{
            ":where(.css-dev-only-do-not-override-poerbe).ant-menu-light":{
                background: "#000 !important",
            }
        }
    };
});
export default useStyles;
