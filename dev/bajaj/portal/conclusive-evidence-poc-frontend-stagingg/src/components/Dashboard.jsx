import React, { useEffect, useState, Fragment } from 'react';
import Moment from 'moment';
import { Grid, Paper, Typography, Box } from '@material-ui/core';
import SyncIcon from '@material-ui/icons/Sync';
import useApiFetch from '../hooks/useApiFetch';

function TableComponent(props) {
  const { tableHeader, tableData = [], tableTitle = '' } = props;

  return (
    <Grid container direction='column' style={{ marginTop: 20 }}>
      <Grid item container direction='row'>
        {tableHeader.map((header, i) => {
          return (
            <Grid
              item
              xs={`${i === 0 ? 7 : 5}`}
              style={{
                border: '1px solid',
                borderRight: `${i === 0 ? 0 : 1}`,
                padding: 5,
              }}
              key={`header${i}`}
            >
              <Typography variant='subtitle2' style={{ textAlign: 'center' }}>
                {header}
              </Typography>
            </Grid>
          );
        })}
      </Grid>
      {tableData.length <= 0 && (
        <Grid item container direction='row'>
          <Grid
            item
            xs
            style={{ border: '1px solid', padding: 20, borderTop: 0 }}
          >
            <Typography variant='subtitle2' style={{ textAlign: 'center' }}>
              No Data Found
            </Typography>
          </Grid>
        </Grid>
      )}
      {tableData &&
        tableData.length > 0 &&
        tableData.map((data, i) => {
          return (
            <Fragment key={`${tableTitle}_${i}`}>
              {tableTitle === 'AllCases' ? (
                data &&
                data.status !== null &&
                data.status.length > 0 && (
                  <DataDisplay data={data} tableTitle={tableTitle} />
                )
              ) : (
                <DataDisplay data={data} tableTitle={tableTitle} />
              )}
            </Fragment>
          );
        })}
    </Grid>
  );
}

function DataDisplay(props) {
  const { data, tableTitle } = props;
  return (
    <Grid item container direction='row'>
      <Fragment>
        <Grid
          item
          xs={7}
          style={{ border: '1px solid', borderTop: 0, borderRight: 0 }}
        >
          <Typography
            variant='subtitle2'
            style={{ textAlign: 'left', padding: 5, paddingLeft: 10 }}
          >
            {tableTitle === 'AllCases'
              ? data.status
              : tableTitle === 'AllAdjudicated'
              ? data.adjudicationResult
              : tableTitle === 'AllPassProcedure' ||
                tableTitle === 'AllFailProcedure'
              ? data.procedureCode
              : ''}
          </Typography>
        </Grid>
        <Grid item xs={5} style={{ border: '1px solid', borderTop: 0 }}>
          <Typography
            variant='subtitle2'
            style={{ textAlign: 'right', padding: 5, paddingRight: 10 }}
          >
            {data.count}
          </Typography>
        </Grid>
      </Fragment>
    </Grid>
  );
}

function Dashboard() {
  const [allCasesData, setAllCasesData] = useState([]);
  const [allAdjudicatedData, setAllAdjudicatedData] = useState([]);
  const [passPCodesData, setPassPCodesData] = useState([]);
  const [failPCodesData, setFailPCodesData] = useState([]);
  const allCases = { header: ['Status', '# of Cases'] };
  const allAdjudicated = { header: ['Result', '# of Cases'] };
  const passProcedureCodes = { header: ['Procedure', '# of Cases'] };
  const failProcedureCodes = { header: ['Procedure', '# of Cases'] };
  const apiFetch = useApiFetch();

useEffect(()=>{
    const role = JSON.parse(localStorage.getItem('role'))
    if(role !== 'super_user'){
      const basePath = process.env.REACT_APP_BASE_URL;
      const redirectPath = '/apps/cev-ui/v0.3.0/claims';
      window.location.href = `${basePath}${redirectPath}`
    }
  },[])


  useEffect(() => {
    apiFetch(`/claims/dashboard/count?status=getAll`, {
      method: 'POST',
    })
      .then((result) => setAllCasesData(result))
      .catch((error) => console.log(error));
    apiFetch('/claims/dashboard/count?status=adjudicated', {
      method: 'POST',
    })
      .then((result) => setAllAdjudicatedData(result))
      .catch((error) => console.log(error));
    apiFetch('/claims/dashboard/count?status=accepted', {
      method: 'POST',
    })
      .then((result) => setPassPCodesData(result))
      .catch((error) => console.log(error));
    apiFetch('/claims/dashboard/count?status=rejected', {
      method: 'POST',
    })
      .then((result) => setFailPCodesData(result))
      .catch((error) => console.log(error));
  }, []);
  return (
    <Grid container direction='row' spacing={2} justify='center'>
      <Grid
        item
        lg={3}
        md={3}
        xs={11}
        sm={11}
        container
        direction='column'
        style={{ width: '30%' }}
        spacing={2}
      >
        <Grid item>
          <Paper
            elevation={0}
            variant='outlined'
            square
            style={{ padding: 10 }}
          >
            <Box style={{ minHeight: 250, padding: 15 }}>
              <Typography
                variant='subtitle1'
                color='primary'
                style={{ fontWeight: 500 }}
              >
                All Cases
              </Typography>
              <TableComponent
                tableHeader={allCases.header}
                tableData={allCasesData}
                tableTitle='AllCases'
              />
            </Box>
          </Paper>
          <Grid item container direction='row' spacing={1}>
            <Grid item style={{ marginTop: 5 }}>
              <SyncIcon
                fontSize='small'
                color='primary'
                style={{ verticalAlign: 'center' }}
              />
            </Grid>
            <Grid item style={{ marginTop: 5 }}>
              <Typography variant='body2' display='inline'>
                {` Last updated on ${Moment(new Date()).format(
                  'YYYY-MM-DD, h:mm:ss a'
                )}`}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
        <Grid item>
          <Paper elevation={0} variant='outlined' square>
            <Box style={{ minHeight: 250, padding: 15 }}>
              <Typography
                variant='subtitle1'
                color='primary'
                style={{ fontWeight: 500 }}
              >
                All Adjudicated Cases
              </Typography>
              <TableComponent
                tableHeader={allAdjudicated.header}
                tableData={allAdjudicatedData}
                tableTitle={'AllAdjudicated'}
              />
            </Box>
          </Paper>
          <Grid item container spacing={1}>
            <Grid item style={{ marginTop: 5 }}>
              <SyncIcon
                fontSize='small'
                color='primary'
                style={{ verticalAlign: 'center' }}
              />
            </Grid>
            <Grid item style={{ marginTop: 5 }}>
              <Typography variant='body2' display='inline'>
                {` Last updated on ${Moment(new Date()).format(
                  'YYYY-MM-DD, h:mm:ss a'
                )}`}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      <Grid item lg={3} md={3} xs={11} sm={11}>
        <Paper elevation={0} variant='outlined' square style={{ padding: 10 }}>
          <Box style={{ minHeight: 250, padding: 15 }}>
            <Typography
              variant='subtitle1'
              color='primary'
              style={{ fontWeight: 500 }}
            >
              Top 10 PASS Procedure Codes
            </Typography>
            <TableComponent
              tableHeader={passProcedureCodes.header}
              tableData={passPCodesData}
              tableTitle={'AllPassProcedure'}
            />
          </Box>
        </Paper>
        <Grid item container direction='row' spacing={1}>
          <Grid item style={{ marginTop: 5 }}>
            <SyncIcon
              fontSize='small'
              color='primary'
              style={{ verticalAlign: 'center' }}
            />
          </Grid>
          <Grid item style={{ marginTop: 5 }}>
            <Typography variant='body2' display='inline'>
              {` Last updated on ${Moment(new Date()).format(
                'YYYY-MM-DD, h:mm:ss a'
              )}`}
            </Typography>
          </Grid>
        </Grid>
      </Grid>
      <Grid item lg={3} md={3} xs={11} sm={11}>
        <Paper elevation={0} variant='outlined' square style={{ padding: 10 }}>
          <Box style={{ minHeight: 250, padding: 15 }}>
            <Typography
              variant='subtitle1'
              color='primary'
              style={{ fontWeight: 500 }}
            >
              Top 10 FAIL Procedure Codes
            </Typography>
            <TableComponent
              tableHeader={failProcedureCodes.header}
              tableData={failPCodesData}
              tableTitle={'AllFailProcedure'}
            />
          </Box>
        </Paper>
        <Grid item container direction='row' spacing={1}>
          <Grid item style={{ marginTop: 5 }}>
            <SyncIcon
              fontSize='small'
              color='primary'
              style={{ verticalAlign: 'center' }}
            />
          </Grid>
          <Grid item style={{ marginTop: 5 }}>
            <Typography variant='body2' display='inline'>
              {` Last updated on ${Moment(new Date()).format(
                'YYYY-MM-DD, h:mm:ss a'
              )}`}
            </Typography>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
}
export default Dashboard;
