var optionsChart1 = {
  series: [22, 78],
  chart: {
    width: '100%',
    type: 'donut',
    height: 170
  },
  plotOptions: {
    pie: {
      startAngle: -90,
      endAngle: 270
    }
  },
  dataLabels: {
    enabled: false
  },
  fill: {
    type: 'gradient',
  },
  legend: {
    show: false,
  },
  responsive: [{
    breakpoint: 480,
    options: {
      chart: {
        width: '100%',
      },
      legend: {
        position: 'bottom'
      }
    }
  }]
};
var chart = new ApexCharts(document.querySelector("#chart1"), optionsChart1);
chart.render();

// Cart 2 start
var optionsChart2 = {
  series: [44, 55, 41 ],
  chart: {
    width: '100%',
    type: 'donut',
    height: 200
  },
  plotOptions: {
    pie: {
      startAngle: -90,
      endAngle: 270
    }
  },
  dataLabels: {
    enabled: false
  },
  fill: {
    type: 'gradient',
  },
  legend: {
    show: true,
    //showForSingleSeries: true,
    position: 'right',
    horizontalAlign: 'center',
    customLegendItems: ['Approved', 'Rejected', 'Query'],
    formatter: function(val, opts) {
      return val + " - " + opts.w.globals.series[opts.seriesIndex]
    }
  },
  responsive: [{
    breakpoint: 480,
    options: {
      chart: {
        width: '100%',
      },
      legend: {
        position: 'bottom'
      }
    }
  }]
};
var chart = new ApexCharts(document.querySelector("#chart2"), optionsChart2);
chart.render();


// Chart for Bar




var optionsChart3 = {
  series: [{
    name: 'Last Year',
    data: [44, 55, 57, 56, 61, 58, 63, 60, 66]
  }, {
    name: 'This Year',
    data: [76, 85, 101, 98, 87, 105, 91, 114, 94]
  }],
  chart: {
    type: 'bar',
    height:200
  },
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '55%',
      endingShape: 'rounded'
    },
  },
  dataLabels: {
    enabled: false
  },
  stroke: {
    show: true,
    width: 2,
    colors: ['transparent']
  },
  xaxis: {
    categories: ['Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
  },
  yaxis: {
    title: false,
  },
  fill: {
    opacity: 1
  },
  legend: {
    show: true,
    showForSingleSeries: true,
    position: 'top',
    horizontalAlign: 'center',
    customLegendItems: ['Last Year', 'This Year']
  },
  // tooltip: {
  //     y: {
  //         formatter: function (val) {
  //             return "$ " + val + " thousands"
  //         }
  //     }
  // }
};

var chart = new ApexCharts(document.querySelector("#Claim_Volumes"), optionsChart3);
chart.render();


// 3 line chart bar

var optionsChart4 = {
  series: [
    {
      data: [
        {
          x: '2008',
          y: [0, 4500]
        },
        {
          x: '2009',
          y: [0, 4100]
        },
        {
          x: '2010',
          y: [0, 7800]
        },
        {
          x: '2011',
          y: [0, 4600]
        },
        {
          x: '2012',
          y: [0, 4100]
        },
        {
          x: '2013',
          y: [0, 6500]
        },
        {
          x: '2014',
          y: [0, 5600]
        }
      ]
    }
  ],
  chart: {
    height: 200,
    type: 'rangeBar',
    zoom: {
      enabled: false
    }
  },
  plotOptions: {
    bar: {
      isDumbbell: true,
      columnWidth: 3,
      dumbbellColors: [['#008FFB', '#00E396']]
    }
  },
  legend: {
    show: true,
    showForSingleSeries: true,
    position: 'top',
    horizontalAlign: 'center',
    customLegendItems: ['Claim Track Hourly Basis']
  },
  fill: {
    type: 'gradient',
    gradient: {
      type: 'vertical',
      gradientToColors: ['#00E396'],
      inverseColors: true,
      stops: [0, 100]
    }
  },
  grid: {
    xaxis: {
      lines: {
        show: true
      }
    },
    yaxis: {
      lines: {
        show: false
      }
    }
  },
  xaxis: {
    tickPlacement: 'on'
  }
};

var chart = new ApexCharts(document.querySelector("#barchart3"), optionsChart4);
chart.render();


// 3 Pie Chart


var optionsChart5 = {
  series: [44, 55, 13, 43],
  chart: {
    width: '100%',
    type: 'pie',
  },
  dataLabels: {
    enabled: false
  },
  legend: {
    show: true,
    showForSingleSeries: true,
    position: 'top',
    horizontalAlign: 'center',
    customLegendItems: ['Delhi', 'Chennai', 'Mumbai', 'Bngalore'],
  },
  responsive: [{
    breakpoint: 480,
    options: {
      chart: {
        width: '100%',
      },
      legend: {
        position: 'bottom'
      }
    }
  }]
};

var chart = new ApexCharts(document.querySelector("#Piechart3"), optionsChart5);
chart.render();

