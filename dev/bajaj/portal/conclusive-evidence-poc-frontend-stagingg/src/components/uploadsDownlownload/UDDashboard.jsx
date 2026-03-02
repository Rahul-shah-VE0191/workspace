import React, { useState, useEffect } from "react";
import useApiFetch from "../../hooks/useApiFetch";
import { Typography } from "@material-ui/core";
import "./uploadsCss.css";
import UploadsTable from "./uploadsTable";
import FilterUploads from "./FilterUploads";
import FilterBatchSummary from "./FilterBatchSummary";
import FormMenu from "../atoms/FormComponents/FormMenu";
import AddProcedureNameDialog from "./AddProcedureNameDialog";
import DocumentPreviewDialog from "./DocumentPreviewDialog";
import CreateBatchDialog from "./CreateBatchDialog";
import FilterForFailed from "./FilterForFailed";
import ErrorDialog from "./ErrorDialog";
import Moment from "moment";
import ChangeBatchPriortyDialog from "./ChangeBatchPriortyDialog";
import ConfirmationDialog from "./ConfirmationDialog";
import WorkAllocationDialog from "./WorkAllocationDialog";
import FormButton from "../atoms/FormComponents/FormButton";
import { AuthContext } from "../../context/auth-context";
var Config = require("../../config");

export default function UDDashboard() {
  const uploadsArray = [
    "Uploads/Downloads",
    "Batch Summary",
    "Downloads failed",
    "Uploads/Verification failed",
  ];
  const apiFetch = useApiFetch();
  const [choosen, setChoosen] = useState(uploadsArray[0]);
  const [selectId, setSelectId] = useState();
  const [selectInsurer, setSelectInsurer] = useState("vitraya");
  const [preview, setPreview] = useState(false);
  const [previewUrls, setPreviewUrls] = useState();
  const [procedureDialogOpen, setProcedureDialogOpen] = useState(false);
  const [createBatchDialogOpen, setCreateBatchDialogOpen] = useState(false);
  const [selectionItems, setSelectionItems] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [errorDialog, setErrorDialog] = useState(false);
  const [changePriorityDialog, setChangePriorityDialog] = useState(false);
  const [refresh, setRefresh] = useState(false);
  const [itemsConfirmation, setItemsConfirmation] = useState([]);
  const [openConfirmations, setOpenConfirmations] = useState(false);
  const [openWorkAllocation, setOpenWorkAllocation] = useState(false);
  const [headerData, setHeaderData] = useState([]);
  const auth = React.useContext(AuthContext);
  const currentDate = new Date()
    .toJSON()
    .slice(0, 10)
    .split("-")
    .reverse()
    .join("-");

  useEffect(() => {
    apiFetch("/downloadedCount")
      .then((response) => {
        setHeaderData(response);
      })
      .catch((error) => console.error(error));
  }, []);

  useEffect(() => {
    switch (choosen) {
      case "Uploads/Downloads":
        setSelectId("uploadsDownloads");
        break;
      case "Batch Summary":
        setSelectId("batchSummary");
        break;
      case "Downloads failed":
        setSelectId("downloadsFailed");
        break;
      default:
        setSelectId("uploadsFailed");
    }
  }, [choosen]);

  useEffect(() => {
    itemsConfirmation.length !== 0 && setOpenConfirmations(true);
  }, [itemsConfirmation]);

  useEffect(()=>{
      const role = JSON.parse(localStorage.getItem('role'))
      if(role !== 'super_user'){
        const basePath = process.env.REACT_APP_BASE_URL;
        const redirectPath = '/apps/cev-ui/v0.3.0/claims';
        window.location.href = `${basePath}${redirectPath}`
      }
    },[])

  const handleSelectInsurer = (option) => {
    switch (option) {
      case "Niva Bupa":
        setSelectInsurer("maxbupa");
        break;
      case "Star Health":
        setSelectInsurer("starhealth");
        break;
      case "Bajaj":
        setSelectInsurer("bajaj");
        break;
      default:
        setSelectInsurer("vitraya");
    }
  };

  function DeleteFailedClaims() {
    selectionItems.lenth === 0 && alert("Select atleast one Claim");
    const claimIdList = [];
    selectionItems.map((item) => {
      claimIdList.push(item.obj_id);
    });
    const data = JSON.stringify({ claimIdList: claimIdList });

    selectionItems.lenth !== 0 &&
      apiFetch("/claims/drop?downloaded=true", { method: "DELETE", data: data })
        .then((response) => {
          response.ok && alert("Successfully Done");
          setRefresh(true);
        })
        .catch((error) => console.log(error));
  }
  const ActionUploads = () => {
    const handleActionType = (option) => {
      selectionItems.length !== 0 && option === "Create Batch"
        ? setCreateBatchDialogOpen(true)
        : selectionItems.length !== 0 && setProcedureDialogOpen(true);
      selectionItems.length === 0 && alert("Please Select atleast one claim ");
      const codeList = [];
      option === "Create Batch" &&
        selectionItems.map(
          (item) =>
            item.vneuron_procedure_names.length === 0 &&
            codeList.push(item.vneuron_procedure_codes)
        );
      option === "Create Batch" &&
        codeList.length !== 0 &&
        alert("In your selected claims some are not having procedure names");
      option === "Create Batch" &&
        codeList.length !== 0 &&
        setCreateBatchDialogOpen(false) &&
        setRefresh(true);
    };
    return (
      <FormMenu
        options={["Create Batch", "Add Procedure Name"]}
        handleMenuItemClick={handleActionType}
        selectOptionOnly={true}
        name="Actions"
      />
    );
  };
  const ActionBatchSummary = () => {
    const handleActionType = (option) => {
      selectionItems.length === 0 && alert("Please Select atleast one batch ");

      const batchNameList = [];
      selectionItems.map((item) => {
        batchNameList.push(item.batchName.toString());
      });

      switch (option) {
        case "Suspend": // suspend a batch
          const suspendData = {
            nameList: batchNameList,
            downloaded: true,
            suspend: true,
          };
          selectionItems.length !== 0 &&
            apiFetch("/claim/batch/suspend/batch", {
              method: "PUT",
              data: JSON.stringify(suspendData),
            })
              .then((response) => {
                alert("Batch suspended successfully");
                setRefresh(true);
              })
              .catch((error) => console.error(error));
          break;
        case "Drop": // drop a batch
          const dropData = { nameList: batchNameList };
          selectionItems.length !== 0 &&
            apiFetch(`/claim/batch/drop?downloaded=true`, {
              method: "DELETE",
              data: JSON.stringify(dropData),
            })
              .then((response) => {
                alert("Batch dropped successfully");
                setRefresh(true);
              })
              .catch((error) => console.error(error));
          break;
        case "Archive": // archive a batch
          const archiveData = {
            nameList: batchNameList,
            downloaded: true,
            archive: true,
          };
          selectionItems.length !== 0 &&
            apiFetch("/claim/batch/archive/batch", {
              method: "PUT",
              data: JSON.stringify(archiveData),
            })
              .then((response) => {
                alert("Batch archived successfully");
                setRefresh(true);
              })
              .catch((error) => console.error(error));
          break;
        case "Generate Report": // Generate a report
          const endpoint = "/claim/batch/batchReport?downloaded=true";
          const token = auth.state.token;
          const reportData = JSON.stringify({ nameList: batchNameList });
          selectionItems.length !== 0 &&
            fetch(`${Config.serverUrl}${endpoint}`, {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Disposition":
                  "attachment; filename=download_file.xlsx",
                "Content-Type":
                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              },

              body: reportData,
            })
              .then((response) => {
                if (response.ok) {
                  return response.blob();
                }
              })
              .then((blob) => {
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.setAttribute(
                  "download",
                  `batch_data${Moment(new Date()).format("DD-MM-YYYY")}.xlsx`
                );
                document.body.appendChild(link);
                link.click();
                setRefresh(true);
              })
              .catch((error) => alert("Failed to download"));
          break;
        case "Pause/Resume":
          const pauseData = {
            nameList: batchNameList,
            status:
              selectionItems[0].status_info["status"] === "PAUSED"
                ? "RESUMED"
                : "PAUSED",
          };
          selectionItems.length !== 0 &&
            apiFetch("/claim/batch/batchStatus?downloaded=true", {
              method: "PUT",
              data: JSON.stringify(pauseData),
            })
              .then((response) => {
                alert(response.Message);
                setRefresh(true);
              })
              .catch((error) => {
                console.error(error);
              });
          break;
        default:
          selectionItems.length !== 0 &&
            option === "Assign Batches" &&
            setOpenWorkAllocation(true);
      }
    };
    return (
      <FormMenu
        options={
          selectionItems.length !== 1
            ? ["Pause/Resume", "Suspend", "Drop", "Archive", "Generate Report"]
            : [
                "Pause/Resume",
                "Suspend",
                "Drop",
                "Archive",
                "Generate Report",
                "Assign Batches",
              ]
        }
        handleMenuItemClick={handleActionType}
        selectOptionOnly={true}
        name="Actions"
      />
    );
  };
  function handleRetryItems() {
    selectionItems.length === 0 && alert("Select atleast one claim");
    const ClaimIdList = [];
    selectionItems.map((item) => {
      ClaimIdList.push(item.obj_id.toString());
    });
    selectionItems.length !== 0 &&
      apiFetch(`/claims/status?downloaded=true&org=${selectInsurer}`, {
        method: "PUT",
        data: JSON.stringify({
          claimIdList: ClaimIdList,
          status: "TO_BE_REDOWNLOADED",
        }),
      })
        .then((response) => {
          alert(response.Message);
          setRefresh(true);
        })
        .catch((error) => console.error(error));
  }

  return (
    <>
      <div className="HeadContainer">
        <div className="HeadLeft">
          <Typography
            varient="subtitle1"
            style={{
              fontFamily: "Actor",
              fontSize: "30px",
              fontWeight: 400,
              letterSpacing: "0.05em",
              paddingLeft: "10px",
            }}
          >
            Uploads/Downloads
          </Typography>
          {choosen === "Uploads/Downloads" ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <p className="metaHeaders">
                Downloads date : <b>{currentDate}</b>
              </p>
              <p className="metaHeaders">
                Claims downloaded : <b>{headerData.downloadedClaims}</b>{" "}
              </p>
              <p className="metaHeaders">
                Claims failed : <b>{headerData.downloadedFailedClaims}</b>
              </p>
            </div>
          ) : choosen === "Batch Summary" ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <p className="metaHeaders">
                Number of Batches created today :{" "}
                <b>{headerData.batchDataCount}</b>
              </p>
              <p className="metaHeaders">
                Batches Failed: <b>{headerData.batchFailedDataCount}</b>
              </p>
              <p className="metaHeaders">
                Last batch created by: <b>{headerData.userLastBatch}</b>
              </p>
            </div>
          ) : choosen === "Downloads failed" ? (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <p className="metaHeaders">
                Total Downloads Failed:{" "}
                <b>{headerData.downloadedFailedClaims}</b>{" "}
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column" }}>
              <p className="metaHeaders">
                Total Uploads Failed: <b>{headerData.uploadedFailedClaims}</b>{" "}
              </p>
            </div>
          )}
        </div>
        <div className="HeadRight">
          {choosen === "Uploads/Downloads" && <ActionUploads />}
          {choosen === "Batch Summary" && <ActionBatchSummary />}
          <FormMenu
            options={["Vitraya", "Star Health", "Niva Bupa"]}
            handleMenuItemClick={handleSelectInsurer}
            selectOptionOnly={true}
          />
        </div>
      </div>
      {choosen === "Uploads/Downloads" && <FilterUploads />}
      {choosen === "Batch Summary" && (
        <FilterBatchSummary selectInsurer={selectInsurer} />
      )}
      {choosen !== "Uploads/Downloads" && choosen !== "Batch Summary" && (
        <FilterForFailed />
      )}
      <div className="headerBox">
        <div className="entityLinksBox">
          {uploadsArray.map((uploadEntity, index) => (
            <a
              style={{ fontSize: "20px", padding: "7px" }}
              className={`${
                choosen === uploadEntity
                  ? "entityLinksSetected"
                  : "entityLinksNotSetected"
              }`}
              onClick={() => {
                setChoosen(uploadEntity);
              }}
            >
              {uploadEntity}
            </a>
          ))}
        </div>
        {choosen === "Batch Summary" && (
          <div>
            <FormButton
              color="primary"
              buttonText=" change the batch priority"
              handleButtonClick={() => setChangePriorityDialog(true)}
            />
          </div>
        )}
        {choosen === "Uploads/Verification failed" && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              padding: "10px",
            }}
          >
            <div style={{ margin: "5px" }}>
              <FormButton
                color="primary"
                buttonText="Create batch"
                handleButtonClick={() => setCreateBatchDialogOpen(true)}
              />
            </div>
            <div style={{ margin: "5px" }}>
              <FormButton
                color="secondary"
                buttonText="Delete "
                handleButtonClick={DeleteFailedClaims}
              />
            </div>
          </div>
        )}
        {choosen === "Downloads failed" && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-around",
              padding: "10px",
            }}
          >
            <div style={{ margin: "5px" }}>
              <FormButton
                color="primary"
                buttonText="Retry"
                handleButtonClick={handleRetryItems}
              />
            </div>
            <div style={{ margin: "5px" }}>
              <FormButton
                color="secondary"
                buttonText="Delete "
                handleButtonClick={DeleteFailedClaims}
              />
            </div>
          </div>
        )}
      </div>
      <UploadsTable
        selectId={selectId}
        setChoosen={setChoosen}
        setPreview={setPreview}
        setPreviewUrls={setPreviewUrls}
        setErrorMessage={setErrorMessage}
        setErrorDialog={setErrorDialog}
        setSelectionItems={setSelectionItems}
        selectInsurer={selectInsurer}
        refresh={refresh}
        setRefresh={setRefresh}
      />

      {previewUrls !== undefined && (
        <DocumentPreviewDialog
          open={preview}
          setPreview={setPreview}
          previewUrls={previewUrls}
        />
      )}
      <AddProcedureNameDialog
        open={procedureDialogOpen}
        setProcedureDialogOpen={setProcedureDialogOpen}
        selectionItems={selectionItems}
        setRefresh={setRefresh}
      />
      <CreateBatchDialog
        open={createBatchDialogOpen}
        setCreateBatchDialogOpen={setCreateBatchDialogOpen}
        selectionItems={selectionItems}
        setRefresh={setRefresh}
        selectId={selectId}
        selectInsurer={selectInsurer}
      />
      <ErrorDialog
        open={errorDialog}
        errorMessage={errorMessage}
        setErrorDialog={setErrorDialog}
      />
      <ChangeBatchPriortyDialog
        open={changePriorityDialog}
        setChangePriorityDialog={setChangePriorityDialog}
        selectInsurer={selectInsurer}
        setItemsConfirmation={setItemsConfirmation}
      />
      <ConfirmationDialog
        open={openConfirmations}
        setOpen={setOpenConfirmations}
        items={itemsConfirmation}
        setRefresh={setRefresh}
      />
      <WorkAllocationDialog
        open={openWorkAllocation}
        setOpenWorkAllocation={setOpenWorkAllocation}
        setRefresh={setRefresh}
        selectionItems={selectionItems}
        setSelectionItems={setSelectionItems}
      />
    </>
  );
}
