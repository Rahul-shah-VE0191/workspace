import React from "react";
import { useHistory } from "react-router-dom";
import { Grid, Button, Typography } from "@material-ui/core";
import { AuthContext } from "../../context/auth-context";
function ClaimPageNotFound() {
  const auth = React.useContext(AuthContext);
  const history = useHistory();
  const handleClick = () => {
    history.push("/");
  };
  return (
    <Grid
      container
      direction="column"
      justify="center"
      alignItems="center"
      spacing={4}
      style={{ marginTop: 80 }}
    >
      <Grid item>
        <Typography variant="h5" color="default">
          Claim Page Not Found
        </Typography>
      </Grid>
      <Grid item>
        <Typography variant="body1">
          We're sorry, the page you have requested is not found.
        </Typography>
      </Grid>
      {auth.state.organization === "vitraya" && (
        <Grid item>
          <Button
            variant="contained"
            color="default"
            disableElevation
            style={{ textDecoration: "none" }}
            onClick={handleClick}
          >
            Return to List Claims
          </Button>
        </Grid>
      )}
    </Grid>
  );
}
export default ClaimPageNotFound;
