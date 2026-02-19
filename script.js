const svg = d3.select("svg");
const width = +svg.attr("width");
const height = +svg.attr("height");
const margin = { top: 50, right: 200, bottom: 60, left: 70 };

svg.attr("viewBox", `0 0 ${width} ${height}`)
   .attr("preserveAspectRatio", "xMidYMid meet");

const chartWidth = width - margin.left - margin.right;
const chartHeight = height - margin.top - margin.bottom;

const chart = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

const color = d3.scaleOrdinal()
    .domain(["All Acute","General Adult","Specialist","Short Stay","All Adult","Older Persons","Child & Adolescent","Forensic"])
    .range(["#3498db","#e74c3c","#2ecc71","#f1c40f","#9b59b6","#1abc9c","#e67e22","#95a5a6"]);

const tooltip = d3.select("body").append("div").attr("class","tooltip");

d3.csv("data.csv").then(data => {

    const wards = ["All Acute","General Adult","Specialist","Short Stay","All Adult","Older Persons","Child & Adolescent","Forensic"];
    const focusWards = ["Child & Adolescent","Short Stay","Older Persons"];

    data.forEach(d => {
        d.Year = +d.Year;
        wards.forEach(w => d[w] = +d[w]);
    });

    const x = d3.scaleLinear().domain(d3.extent(data, d => d.Year)).range([0, chartWidth]);
    const y = d3.scaleLinear().domain([0,30]).range([chartHeight, 0]);

    // Axes
    chart.append("g").attr("transform", `translate(0,${chartHeight})`).call(d3.axisBottom(x).tickFormat(d3.format("d")));
    chart.append("g").call(d3.axisLeft(y).ticks(10).tickFormat(d => d + "%"));

    // Gridlines
    chart.append("g").attr("class", "grid").call(d3.axisLeft(y).tickSize(-chartWidth).tickFormat("")).attr("stroke-opacity", 0.1);

    // Axis labels
    chart.append("text").attr("x", chartWidth/2).attr("y", chartHeight+45).attr("text-anchor","middle").style("font-size","16px").text("Year");
    chart.append("text").attr("transform","rotate(-90)").attr("x",-chartHeight/2).attr("y",-50).attr("text-anchor","middle").style("font-size","16px").text("Readmission Rate (%)");

    // Legend
    const legendGroup = svg.append("g").attr("class","legend-group");
    legendGroup.append("text").attr("class","legend-title").attr("x", width - margin.right + 20).attr("y", margin.top - 15).text("Ward Category");

    function drawLegend(selectedWards) {
        const legendData = [...selectedWards, "Average"]; // Include average
        const legend = legendGroup.selectAll(".legend").data(legendData).join("g").attr("class","legend").attr("transform",(d,i)=>`translate(${width-margin.right+20},${margin.top+i*22})`);
        legend.selectAll("*").remove();

        legend.append("rect")
            .attr("width",14)
            .attr("height",14)
            .attr("fill", d => d==="Average" ? "none" : color(d))
            .attr("stroke", d => d==="Average" ? "#2c3e50" : "none") // DARK BLUE
            .attr("stroke-dasharray", d => d==="Average" ? "6,4" : "0");

        legend.append("text")
            .attr("x",22)
            .attr("y",11)
            .text(d=>d);
    }

    function drawLine(ward, delay=0) {
        const lineWidth = focusWards.includes(ward) ? 4 : 3;

        const lineGenerator = d3.line().x(d => x(d.Year)).y(d => y(d[ward])).curve(d3.curveLinear);
        const group = chart.append("g").attr("class","line-group");

        const path = group.append("path").datum(data).attr("fill","none").attr("stroke", color(ward)).attr("stroke-width", lineWidth).attr("d", lineGenerator);

        const totalLength = path.node().getTotalLength();
        path.attr("stroke-dasharray", totalLength).attr("stroke-dashoffset", totalLength)
            .transition().delay(delay).duration(2000).attr("stroke-dashoffset",0);

        // Hover effect
        path.on("mouseover", function() {
            d3.selectAll(".line-group path").attr("opacity",0.3);
            d3.select(this).attr("opacity",1).attr("stroke-width", lineWidth+2);
        }).on("mouseout", function() {
            d3.selectAll(".line-group path").attr("opacity",1).attr("stroke-width", lineWidth);
        });

        // Circles for tooltip
        group.selectAll("circle").data(data).enter().append("circle")
            .attr("cx", d=>x(d.Year))
            .attr("cy", d=>y(d[ward]))
            .attr("r",8)
            .attr("fill", color(ward))
            .style("opacity",0)
            .on("mouseover", function(event,d,i){
                d3.select(this).style("opacity",1).attr("r",10);
                tooltip.transition().duration(150).style("opacity",1);

                const change = i>0 ? d[ward]-data[i-1][ward] : 0;
                const sign = change>0 ? "+" : "";
                const changeText = i===0 ? "N/A" : `${sign}${change.toFixed(1)}%`;

                tooltip.html(`<strong>${ward}</strong><br>Year: ${d.Year}<br>Rate: ${d[ward]}%<br>Change: ${changeText}`)
                    .style("left",(event.pageX+10)+"px")
                    .style("top",(event.pageY-30)+"px");
            })
            .on("mouseout", function(){
                d3.select(this).style("opacity",0).attr("r",8);
                tooltip.transition().duration(150).style("opacity",0);
            });
    }

    // Average line with tooltip
    function drawAverageLine(selectedWards) {
        if(selectedWards.length === 0) return;

        const avgData = data.map((d,i) => {
            const sum = selectedWards.reduce((acc,w) => acc + d[w],0);
            return {Year: d.Year, avg: sum/selectedWards.length};
        });

        const lineGen = d3.line().x(d => x(d.Year)).y(d => y(d.avg)).curve(d3.curveLinear);
        const path = chart.append("path").datum(avgData)
            .attr("fill", "none")
            .attr("stroke", "#2c3e50") // DARK BLUE
            .attr("stroke-width", 3)
            .attr("stroke-dasharray", "6,4")
            .attr("class", "average-line")
            .attr("d", lineGen);

        // Animate average line
        const totalLength = path.node().getTotalLength();
        path.attr("stroke-dasharray", totalLength + " " + totalLength)
            .attr("stroke-dashoffset", totalLength)
            .transition().duration(2000).attr("stroke-dashoffset", 0);

        // Tooltip circles
        const group = chart.append("g").attr("class","average-tooltip-group");
        group.selectAll("circle").data(avgData).enter().append("circle")
            .attr("cx", d => x(d.Year))
            .attr("cy", d => y(d.avg))
            .attr("r", 6)
            .attr("fill", "#2c3e50") // DARK BLUE
            .attr("opacity", 0)
            .on("mouseover", function(event, d, i){
                d3.select(this).attr("r", 8).attr("opacity", 1);

                const index = avgData.indexOf(d);
                const change = index > 0 ? d.avg - avgData[index-1].avg : 0;
                const sign = change > 0 ? "+" : "";
                const changeText = index===0 ? "N/A" : `${sign}${change.toFixed(1)}%`;

                tooltip.transition().duration(150).style("opacity",1);
                tooltip.html(`<strong>Average</strong><br>Year: ${d.Year}<br>Rate: ${d.avg.toFixed(1)}%<br>Change: ${changeText}`)
                    .style("left",(event.pageX+10)+"px")
                    .style("top",(event.pageY-30)+"px");
            })
            .on("mouseout", function(){
                d3.select(this).attr("r", 6).attr("opacity", 0);
                tooltip.transition().duration(150).style("opacity",0);
            });
    }

    function update(selectedWards){
        chart.selectAll(".line-group").remove();
        chart.selectAll(".average-line").remove();
        chart.selectAll(".average-tooltip-group").remove();
        drawLegend(selectedWards);

        focusWards.forEach(w => { if(selectedWards.includes(w)) drawLine(w,0); });
        selectedWards.forEach(w => { if(!focusWards.includes(w)) drawLine(w,2500); });

        drawAverageLine(selectedWards);
    }

    // Checkbox interactivity
    d3.selectAll("#controls input").on("change", function(){
        const selected = [];
        d3.selectAll("#controls input").each(function() {
            const label = d3.select(this.parentNode);
            if(this.checked) {
                label.classed("selected", true);
                selected.push(this.value);
            } else {
                label.classed("selected", false);
            }
        });
        update(selected);
    });

    // Initialize selected classes
    d3.selectAll("#controls input:checked").each(function(){ d3.select(this.parentNode).classed("selected", true); });

    // Select/Deselect All button
    d3.select("#toggle-all").on("click", function(){
        const allChecked = d3.selectAll("#controls input").nodes().every(n => n.checked);
        d3.selectAll("#controls input").property("checked", !allChecked).dispatch("change");
    });

    // Initial draw
    update(wards);
});