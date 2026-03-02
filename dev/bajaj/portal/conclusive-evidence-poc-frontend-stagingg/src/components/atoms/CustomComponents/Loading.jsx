import React from 'react';
import CircularProgress from '@material-ui/core/CircularProgress';
import { Grid, Typography } from '@material-ui/core';

function Loading() {
  return (
    <Grid
      container
      direction='column'
      justify='center'
      alignItems='center'
      spacing={4}
      style={{ marginTop: 50 }}
    >
      <Grid item>
        <CircularProgress
          fontSize='large'
          color='primary'
          style={{ verticalAlign: 'middle', marginRight: 10 }}
        />
      </Grid>
      <Grid item>
        <Typography variant='body1'>vNeuron Loading ...</Typography>
      </Grid>
    </Grid>
  );
}
export default Loading;
