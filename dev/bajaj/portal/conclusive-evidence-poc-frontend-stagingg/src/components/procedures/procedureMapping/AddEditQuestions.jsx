import React, { useState } from "react";
import { Button, Grid } from "@material-ui/core";
import SelectInsurer from "../../atoms/CustomComponents/SelectInsurer";
import { AuthContext } from "../../../context/auth-context";
import ProcedureQuestions from "./ProcedureQuestions";
import FormDialog from "../../atoms/FormComponents/FormDialog";
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import useApiFetch from "../../../hooks/useApiFetch";
import { CircularProgress } from "@mui/material";
import BackButton from "../../atoms/FormComponents/BackButton";

export default function AddEditQuestions() {
  const location = useLocation().search;
  const getProcedureId = new URLSearchParams(location).get("procedureId");
  const getType = new URLSearchParams(location).get("type");
  const getOrg = new URLSearchParams(location).get("org");
  const apiFetch = useApiFetch();
  const auth = React.useContext(AuthContext);
  const [selectInsurer, setSelectInsurer] = useState(auth.state.organization);
  const [loading, setLoading] = useState(false);
  const [enableOverride, setEnableOverride] = useState(false);
  const [data, setData] = useState([]);
  const handleSelectInsurer = (option) => {
    switch (option) {
      case "Niva Bupa":
        setSelectInsurer("maxbupa");
        break;
      case "Star Health":
        setSelectInsurer("starhealth");
        break;
      case "ML":
        setSelectInsurer("ML");
        break;
      case "Bajaj":
        setSelectInsurer("bajaj");
        break;
      default:
        setSelectInsurer("vitraya");
    }
  };

  useEffect(() => {
    getProcedureId !== null && setLoading(true);
    getProcedureId !== null &&
      apiFetch(`/ppq/${getProcedureId}?org=${getOrg}`)
        .then((data) => {
          setData(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error(err);
          setLoading(false);
        });
  }, [getProcedureId]);
  useEffect(() => {
    getOrg !== null && setSelectInsurer(getOrg);
  }, [getOrg]);
  return (
    <Grid container direction="column" spacing="2">
      {getProcedureId === null && (
        <Grid
          item
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: 10,
            width: "100%",
          }}
        >
          <Grid item style={{ display: "flex" }}>
            <BackButton />
            <SelectInsurer handleSelectInsurer={handleSelectInsurer} />
          </Grid>
          <Grid
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 15,
            }}
          >
            <Button
              color="primary"
              variant="contained"
              size="small"
              style={{ marginTop: 15 }}
              onClick={() => setEnableOverride(true)}
            >
              Enable Procedure Override
            </Button>
          </Grid>
        </Grid>
      )}
      {getProcedureId !== null && selectInsurer === "vitraya" && (
        <Grid
          style={{
            display: "flex",
            justifyContent: "space-between",
            padding: 10,
            width: "100%",
          }}
        >
          <BackButton />
          <Button
            color="primary"
            variant="contained"
            size="small"
            style={{ marginTop: 15 }}
            onClick={() => setEnableOverride(true)}
          >
            Enable Procedure Override
          </Button>
        </Grid>
      )}
      <Grid item style={{ display: "grid", placeItems: "center" }}>
        <h2>
          {getProcedureId === null ? `Create ` : `Edit `}Procedure Protocol
          Question for {selectInsurer.toUpperCase()}
        </h2>
      </Grid>
      {loading === true && (
        <div
          style={{
            display: "table",
            width: "100%",
            height: "100%",
          }}
        >
          <div
            style={{
              display: "table-cell",
              width: "100px",
              height: "100%",
              paddingTop: 300,
              verticalAlign: "top",
              textAlign: "center",
            }}
          >
            <CircularProgress />
          </div>
        </div>
      )}

      {loading === false && (
        <ProcedureQuestions
          selectInsurer={selectInsurer}
          enableOverride={enableOverride}
          setEnableOverride={setEnableOverride}
          data={data}
          getProcedureId={getProcedureId}
          getType={getType}
        />
      )}

      <FormDialog
        openDialog={enableOverride}
        setOpenDialog={setEnableOverride}
        viewDataInComponent="enableOverride"
        getProcedureId={getProcedureId}
      />
    </Grid>
  );
}
