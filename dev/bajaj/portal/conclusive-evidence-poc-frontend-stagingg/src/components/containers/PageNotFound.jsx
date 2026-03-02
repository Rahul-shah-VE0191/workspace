import React from "react";
import BugReportIcon from "@material-ui/icons/BugReport";
import { useHistory } from "react-router-dom";
import { Grid, Button, Typography } from "@material-ui/core";
import { AuthContext } from "../../context/auth-context";

function PageNotFound() {
  const history = useHistory();
  const auth = React.useContext(AuthContext);

  const handleClick = () => {
    history.push("/");
    auth.dispatch({ type: "LOGOUT" });
    //cacheDispatch({ type: 'CLEAR' });
  };
  return (
    <Grid
      container
      direction="column"
      justify="center"
      alignItems="center"
      spacing={4}
      style={{ marginTop: 40 }}
    >
      <Grid item>
        <Typography variant="h5" color="primary">
          <BugReportIcon
            fontSize="large"
            color="primary"
            style={{ verticalAlign: "middle", marginRight: 10 }}
          />
          Page Not Found
        </Typography>
      </Grid>
      <Grid item>
        <Typography variant="body1">
          We're sorry, the page you have requested is not found. Please go back
          to the homepage and login again.
        </Typography>
      </Grid>

      <Grid item>
        <Button
          variant="contained"
          color="primary"
          disableElevation
          onClick={handleClick}
        >
          Return to HomePage
        </Button>
      </Grid>
    </Grid>
  );
}
export default PageNotFound;
