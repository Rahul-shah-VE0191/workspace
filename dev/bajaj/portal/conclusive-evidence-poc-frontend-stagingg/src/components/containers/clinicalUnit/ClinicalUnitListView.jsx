import React, { Fragment } from 'react';
import {
  Grid,
  Typography,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@material-ui/core';

import { makeStyles } from '@material-ui/core/styles';

import Style from '../style';

function ClinicalUnitListView(props) {
  const { viewData } = props;
  const classes = Style();
  return (
    <Fragment>
      {viewData && (
        <Grid container direction='column'>
          <Grid item style={{ marginBottom: 10 }}>
            <Typography
              variant='h6'
              display='inline'
              style={{ opacity: 0.6 }}
              gutterBottom
            >
              {` TestUnit - `}
            </Typography>
            <Typography
              variant='h6'
              display='inline'
              style={{ padding: 10, verticalAlign: 'center' }}
              gutterBottom
            >
              {viewData.name}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography
              variant='body1'
              style={{
                padding: 10,
                verticalAlign: 'center',
                opacity: '0.7',
                fontWeight: 500,
              }}
            >
              Alias
            </Typography>
          </Grid>
          <Grid item style={{ padding: 10 }}>
            {viewData && (
              <Table style={{ width: '50%', border: '1px solid #e0e0e0' }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Keyword</TableCell>
                    <TableCell align='left'>Converison Unit</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {viewData &&
                    viewData.alias &&
                    viewData.alias.map((aliasObj, i) => {
                      return (
                        <TableRow key={i}>
                          <TableCell component='th' scope='row'>
                            {aliasObj.keyword}
                          </TableCell>
                          <TableCell align='left' style={{ paddingLeft: 30 }}>
                            {aliasObj.conversion_unit}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </TableBody>
              </Table>
            )}
          </Grid>
        </Grid>
      )}
    </Fragment>
  );
}

export default ClinicalUnitListView;
