// Javascript
navigator.mediaDevices.getUserMedia({
    video: {
      width:    1000,
      height:   window.innerHeight/window.innerWidth*1000,
      frameRate: 10
    }
  }
).then(function(stream) {
  let video = document.querySelector('video');
  video.srcObject = stream;
  video.onloadedmetadata = function(e) {
    var canvas = document.querySelector("canvas")
    var ctx = canvas.getContext("2d", { willReadFrequently: true })

    canvas.width = 1000;
    canvas.height = window.innerHeight/window.innerWidth*1000;

    draw(ctx, canvas.width, canvas.height, video)
  };

  
})

function draw(context, w, h, v) {
    context.clearRect(0, 0, w, h)
    context.drawImage(v, 0, 0, w, h)
    let pixels = context.getImageData(0, 0, w, h)
    let data = pixels.data

    let highestAvg = 0;
    let lowestAvg = 255;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            let coord = (y*w + x)*4;
            let r = data[coord];
            let g = data[coord+1];
            let b = data[coord+2];

            // let avg = (r + g + b)/3
            // r = Math.round(avg/255)*255
            // g = 255
            // b = 255
            // if (r < 60 && g < 60 && b < 60 && y < h/2) {
            //     r = 100
            //     g = 0
            //     b = 0
            // }

            // data[coord] = r
            // data[coord + 1] = g
            // data[coord + 2] = b
            let avg = (r+g+b)/3;
            highestAvg = Math.max(avg, highestAvg);
            lowestAvg = Math.min(avg, lowestAvg)
        }
    }

    numChunks = 4;
    let brightPoints = []
    let lowPoints = []
    for (chunkX = 0; chunkX < numChunks; chunkX++) {
        for (chunkY = 0; chunkY < numChunks; chunkY++) {
            let highestBrightness = 0;
            let highestXY = [0,0];

            let lowestBrightness = 1;
            let lowestXY = [0,0];
            for (let y = h/numChunks*chunkY; y < h/numChunks*(chunkY+1); y++) {
                for (let x = w/numChunks*chunkX; x < w/numChunks*(chunkX+1); x++) {
                    let coord = (y*w+x)*4;
                    let r = data[coord];
                    let g = data[coord+1];
                    let b = data[coord+2];
        
                    let normBrightness = ((r+g+b)/3 - lowestAvg)/(highestAvg - lowestAvg);
                    
                    if (normBrightness > highestBrightness) {
                        highestBrightness = normBrightness
                        highestXY = [x, y]
                        data[coord] = 255;
                    }

                    if (normBrightness < lowestBrightness) {
                        lowestBrightness = normBrightness
                        lowestXY = [x, y]
                        data[coord + 1] = 255;
                    }
                }
            }
            if (highestBrightness > 0.95) {
                brightPoints.push(highestXY)
            }
            if (lowestBrightness < 0.05) {
                lowPoints.push(lowestXY)
            }
        }
    }
    
    context.putImageData(pixels, 0, 0)
    
    for (let k = 0; k < brightPoints.length; k++) {
        context.strokeStyle = "red";
        context.beginPath();
        context.rect(brightPoints[k][0] - 50, brightPoints[k][1] - 60, 100, 120);
        context.closePath();
        context.stroke();
        context.fillStyle = "red";
        context.beginPath();
        context.rect(brightPoints[k][0] - 50, brightPoints[k][1] - 75, 80, 15);
        context.closePath();
        context.fill();
        context.stroke();
        context.fillStyle = "white"
        context.fillText("Bright spot", brightPoints[k][0] - 45, brightPoints[k][1] - 65)
    }
    for (let k = 0; k < lowPoints.length; k++) {
        context.strokeStyle = "blue";
        context.beginPath();
        context.rect(lowPoints[k][0] - 50, lowPoints[k][1] - 60, 100, 120);
        context.closePath();
        context.stroke();
        context.fillStyle = "blue";
        context.beginPath();
        context.rect(lowPoints[k][0] - 50, lowPoints[k][1] - 75, 80, 15);
        context.closePath();
        context.fill();
        context.stroke();
        context.fillStyle = "white"
        context.fillText("Dark spot", lowPoints[k][0] - 45, lowPoints[k][1] - 65)
    }

    setTimeout(() => {
        draw(context, w, h, v)
    }, 100)
}