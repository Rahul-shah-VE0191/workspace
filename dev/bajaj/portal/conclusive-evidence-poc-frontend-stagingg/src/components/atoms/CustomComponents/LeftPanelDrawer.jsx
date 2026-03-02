import React from "react";
import { Link, useLocation } from "react-router-dom";
import clsx from "clsx";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import {
  Drawer,
  Grid,
  Avatar,
  AppBar,
  Toolbar,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  CssBaseline,
  Divider,
  IconButton,
  Typography,
} from "@material-ui/core";

import MenuIcon from "@material-ui/icons/Menu";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";

import Header from "../../Header";
import { indigo } from "@material-ui/core/colors";
import { AuthContext } from "../../../context/auth-context";
import {
  CacheDispatchContext,
  CacheStateContext,
} from "../../../context/cache-context";

const drawerWidth = 240;

const useStyles = makeStyles((theme) => ({
  avatar: {
    // color: indigo[500],
    // backgroundColor: '#fff',
    backgroundColor: indigo[500],
    color: "#fff",
    fontWeight: 500,

    border: `2px solid ${indigo[500]}`,
    width: theme.spacing(4),
    height: theme.spacing(4),
    fontSize: 13,
  },

  root: {
    display: "flex",
  },
  appBar: {
    zIndex: theme.zIndex.drawer + 1,
    backgroundColor: "#ffff",
    color: "black",
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
  },
  appBarShift: {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(["width", "margin"], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  },
  menuButton: {
    marginRight: 36,
  },
  hide: {
    display: "none",
  },
  drawer: {
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: "nowrap",
  },
  drawerOpen: {
    width: drawerWidth,
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
    "&::-webkit-scrollbar": {
      width: "0.4em",
    },
    "&::-webkit-scrollbar-track": {
      boxShadow: "inset 0 0 6px rgba(0,0,0,0.00)",
      webkitBoxShadow: "inset 0 0 6px rgba(0,0,0,0.00)",
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "rgba(0,0,0,.1)",
      outline: "1px solid slategrey",
    },
  },
  drawerClose: {
    transition: theme.transitions.create("width", {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    overflowX: "hidden",
    width: theme.spacing(7) + 1,
    [theme.breakpoints.up("sm")]: {
      width: theme.spacing(8) + 1,
    },
    "&::-webkit-scrollbar": {
      width: "0.4em",
    },
    "&::-webkit-scrollbar-track": {
      boxShadow: "inset 0 0 6px rgba(0,0,0,0.00)",
      webkitBoxShadow: "inset 0 0 6px rgba(0,0,0,0.00)",
    },
    "&::-webkit-scrollbar-thumb": {
      backgroundColor: "rgba(0,0,0,.1)",
      outline: "1px solid slategrey",
    },
  },

  toolbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    padding: theme.spacing(0, 1),
    // necessary for content to be below app bar
    ...theme.mixins.toolbar,
  },
  content: {
    flexGrow: 1,
    padding: theme.spacing(3),
  },
}));

export default function LeftPanelDrawer(props) {
  const classes = useStyles();
  const auth = React.useContext(AuthContext);
  const location = useLocation();

  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const cacheDispatch = React.useContext(CacheDispatchContext);
  const { iframeLoading = false } = React.useContext(CacheStateContext);

  const insurerHeaderList = [
    {
      avatarText: "DB",
      title: "Dashboard",
      url: "/dashboard",
      id: "dashboard",
      displayText: "DashBoard",
    },
    {
      avatarText: "CR",
      title: "Claims to Review",
      url: "/claims",
      id: "claims",
      displayText: "Claim",
    },
    {
      avatarText: "UD",
      title: "Uploads and Downloads",
      url: "/up",
      id: "uploadsDownloads",
      displayText: "Uploads and Downloads",
    },
  ];
  const mastersHeaderList = [
    {
      avatarText: "PP",
      title: "Procedure Protocols",
      url: "/rules",
      id: "rules",
      displayText: "Procedure Protocols",
    },
    // {
    //   avatarText: 'PQ',
    //   title: 'Procedure Protocols Questions',
    //   url: '/procedureQuestions',
    //   id: 'procedureQuestions',
    //   displayText: 'Procedure Questions',
    // },

    {
      avatarText: "CA",
      title: "Clinical Attribute",
      url: "/clinicalAttribute",
      id: "clinicalAttribute",
      displayText: "Clinical Attribute",
    },
    {
      avatarText: "PR",
      title: "Procedures",
      url: "/procedures",
      id: "procedures",
      displayText: "Procedure",
    },
    {
      avatarText: "PG",
      title: "Procedure Group",
      url: "/procedureGroup",
      id: "procedureGroup",
      displayText: "Procedure Group",
    },
    {
      avatarText: "DI",
      title: "Diagnosis",
      url: "/diagnoses",
      id: "diagnoses",
      displayText: "Diagnosis",
    },
    {
      avatarText: "EV",
      title: "Evidence",
      url: "/evidence",
      id: "evidence",
      displayText: "Evidence",
    },
    {
      avatarText: "DO",
      title: "Document",
      url: "/document",
      id: "document",
      displayText: "Document",
    },
    // {
    //   avatarText: 'AN',
    //   title: 'Annotation',
    //   url: '/annotation',
    //   id: 'annotation',
    //   displayText: 'Annotation',
    // },
    {
      avatarText: "TI",
      title: "Tissues",
      url: "/tissues",
      id: "tissues",
      displayText: "Tissue",
    },
    {
      avatarText: "DR",
      title: "Drugs",
      url: "/drugs",
      id: "drugs",
      displayText: "Drug",
    },
    {
      avatarText: "TU",
      title: "Test Unit",
      url: "/clinicalUnit",
      id: "clinicalUnit",
      displayText: "Test Unit",
    },
    {
      avatarText: "HO",
      title: "Hospitals",
      url: "/hospitals",
      id: "hospitals",
      displayText: "Hospital",
    },
    {
      avatarText: "DS",
      title: "Document Segregation",
      url: "/docgroups",
      id: "docgroups",
      displayText: "Document Segregation",
    },
  ];

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const handleNavIconClick = (i, item) => {
    cacheDispatch({ type: "SET_ENABLE_BATCH_FETCH", payload: false });
    cacheDispatch({ type: "SET_ENABLE_SEARCH", payload: false });
    cacheDispatch({ type: "SET_SEARCH_QUERY", payload: null });
    cacheDispatch({
      type: "SET_CURRENT_HEADER",
      payload: { ...item, ...{ selectedHeader: `commonPanel_${i}` } },
    });
    setOpen(false);
  };
  return (
    <div className={classes.root}>
      <Grid item xs={12} container>
        {iframeLoading === false &&
          !location.search.includes("iframeauthenticate") && (
            <Grid item xs={12}>
              <CssBaseline />
              <AppBar
                position="fixed"
                className={clsx(classes.appBar, {
                  [classes.appBarShift]: open,
                })}
              >
                <Toolbar>
                  {auth.state.user && auth.state.organization === "vitraya" && (
                    <IconButton
                      color="inherit"
                      aria-label="open drawer"
                      onClick={handleDrawerOpen}
                      edge="start"
                      className={clsx(classes.menuButton, {
                        [classes.hide]: open,
                      })}
                    >
                      <MenuIcon />
                    </IconButton>
                  )}
                  <Header handleDrawerOpen={handleDrawerOpen} />
                </Toolbar>
              </AppBar>
            </Grid>
          )}
        {auth.state.user &&
          auth.state.organization === "vitraya" &&
          iframeLoading === false &&
          !location.search.includes("iframeauthenticate") && (
            <Grid item style={{ width: "4%" }}>
              <Drawer
                variant="permanent"
                className={clsx(classes.drawer, {
                  [classes.drawerOpen]: open,
                  [classes.drawerClose]: !open,
                })}
                classes={{
                  paper: clsx({
                    [classes.drawerOpen]: open,
                    [classes.drawerClose]: !open,
                  }),
                }}
              >
                <div className={classes.toolbar}>
                  <IconButton onClick={handleDrawerClose}>
                    {theme.direction === "rtl" ? (
                      <ChevronRightIcon />
                    ) : (
                      <ChevronLeftIcon />
                    )}
                  </IconButton>
                </div>
                <Divider />
                <React.Fragment>
                  <List>
                    <DisplayListItem
                      headerList={insurerHeaderList}
                      handleNavIconClick={handleNavIconClick}
                    />
                    <Divider />
                    {open === true && (
                      <ListItem>
                        <ListItemText
                          primary={
                            <Typography
                              variant="subtitle1"
                              style={{ fontWeight: 500, opacity: "0.7" }}
                            >
                              Current Masters
                            </Typography>
                          }
                        />
                      </ListItem>
                    )}

                    <DisplayListItem
                      headerList={mastersHeaderList}
                      handleNavIconClick={handleNavIconClick}
                    />
                  </List>
                </React.Fragment>
              </Drawer>
            </Grid>
          )}

        <Grid
          item
          style={{
            width: `${auth.state.organization === "vitraya" ? "95%" : "100%"}`,
            padding: 0,
          }}
        >
          {iframeLoading === false && <div className={classes.toolbar} />}

          {props.children}
        </Grid>
      </Grid>
    </div>
  );
}

function DisplayListItem(props) {
  const classes = useStyles();
  const { header = {} } = React.useContext(CacheStateContext);
  const { headerList = [], handleNavIconClick } = props;

  return (
    <React.Fragment>
      {headerList.map((item, i) => {
        return (
          <Link
            to={{
              pathname: `/${item.id}`,
              state: {
                headerText: item,
                name: `commonPanel_${i}`,
              },
            }}
            style={{ textDecoration: "none", color: "black" }}
            onClick={() => {
              handleNavIconClick(i, item);
            }}
            key={`${item.id}_${i}`}
          >
            <ListItem
              button
              key={item.id}
              style={{
                paddingBottom: 15,
                backgroundColor: `${
                  header && header.id && header.id === item.id
                    ? "#efefef"
                    : "#ffff"
                }`,
              }}
            >
              <ListItemIcon>
                <Avatar
                  // variant='square'
                  className={classes.avatar}
                  color="primary"
                >
                  {item.avatarText}
                </Avatar>
              </ListItemIcon>
              <ListItemText primary={item.title} />
            </ListItem>
          </Link>
        );
      })}
    </React.Fragment>
  );
}
