import React from 'react';
import { Grid, Typography } from '@material-ui/core';
import { useParams, useLocation } from 'react-router-dom';

function MessageDisplay(props) {
  const { message = '' } = props;
  return (
    <Grid
      container
      direction='column'
      justify='center'
      alignItems='center'
      spacing={4}
      style={{ marginTop: 100 }}
    >
      <Grid item>
        <Typography variant='h5' style={{ opacity: '0.7' }}>
          {message}
        </Typography>
      </Grid>
    </Grid>
  );
}
export default MessageDisplay;
