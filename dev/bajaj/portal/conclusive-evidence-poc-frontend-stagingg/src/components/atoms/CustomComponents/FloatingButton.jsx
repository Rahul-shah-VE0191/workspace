import React from "react";
import { makeStyles } from "@material-ui/core/styles";
import Fab from "@material-ui/core/Fab";
import AddIcon from "@material-ui/icons/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";

const useStyles = makeStyles((theme) => ({
  root: {
    position: "fixed",
    bottom: theme.spacing(1),
    left: 100,
    zIndex: 9999,
  },
}));

const FloaterButton = (props) => {
  const classes = useStyles();
  const handleClickOpen = () => {
    props.setOpenAnnotaion(true);
  };
  return (
    <>
      <Fab
        className={classes.root}
        color="primary"
        size="small"
        aria-label="add"
        onClick={handleClickOpen}
        variant="extended"
      >
        <span>{props.text} </span>
        {props.text === "Add Annotation" ? <AddIcon /> : <VisibilityIcon />}
      </Fab>
    </>
  );
};

export default FloaterButton;
