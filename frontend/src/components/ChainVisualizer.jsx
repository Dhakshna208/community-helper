import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import api from '../utils/api';

const ChainVisualizer = ({ userId }) => {
  const svgRef = useRef(null);
  const [chainData, setChainData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tooltip, setTooltip] = useState({ visible: false, content: '', x: 0, y: 0 });

  useEffect(() => {
    if (!userId) return;
    api.get(`/chain/${userId}`)
      .then((res) => setChainData(res.data))
      .catch(() => setChainData({ nodes: [], links: [], totalReached: 0 }))
      .finally(() => setLoading(false));
  }, [userId]);

  useEffect(() => {
    if (!chainData || !svgRef.current) return;

    const { nodes, links } = chainData;
    if (!nodes.length) return;

    const container = svgRef.current.parentElement;
    const width = container.clientWidth || 600;
    const height = Math.min(420, Math.max(240, nodes.length * 70));

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();
    svg.attr('width', width).attr('height', height);

    const defs = svg.append('defs');
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '-10 -5 10 10')
      .attr('refX', 28)
      .attr('refY', 0)
      .attr('orient', 'auto')
      .attr('markerWidth', 8)
      .attr('markerHeight', 8)
      .append('path')
      .attr('d', 'M -10,-5 L 0,0 L -10,5')
      .attr('fill', '#0D9488');

    const simulation = d3.forceSimulation(nodes)
      .force('link', d3.forceLink(links).id((d) => d.id).distance(120))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide(45));

    const link = svg.append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('stroke', '#0D9488')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0)
      .attr('marker-end', 'url(#arrowhead)');

    const nodeGroup = svg.append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('opacity', 0)
      .style('cursor', 'pointer')
      .call(
        d3.drag()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    nodeGroup.append('circle')
      .attr('r', 26)
      .attr('fill', '#0D9488')
      .attr('stroke', '#fff')
      .attr('stroke-width', 3);

    nodeGroup.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', 'white')
      .attr('font-size', '13px')
      .attr('font-weight', 'bold')
      .text((d) => d.name?.[0]?.toUpperCase() || '?');

    nodeGroup.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '44px')
      .attr('fill', '#374151')
      .attr('font-size', '11px')
      .attr('font-weight', '500')
      .text((d) => d.name?.split(' ')[0] || '');

    nodeGroup.on('mouseover', (event, d) => {
      const link = links.find((l) => l.source.id === d.id || l.target.id === d.id);
      const content = link
        ? `${d.name} — ${link.source.id === d.id ? 'helped' : 'was helped'}\n"${link.helpTitle || 'Help given'}" (${link.hours}h)`
        : d.name;
      setTooltip({ visible: true, content, x: event.clientX, y: event.clientY });
    })
    .on('mousemove', (event) => {
      setTooltip((t) => ({ ...t, x: event.clientX, y: event.clientY }));
    })
    .on('mouseout', () => {
      setTooltip((t) => ({ ...t, visible: false }));
    });

    simulation.on('tick', () => {
      link
        .attr('x1', (d) => d.source.x)
        .attr('y1', (d) => d.source.y)
        .attr('x2', (d) => d.target.x)
        .attr('y2', (d) => d.target.y);

      nodeGroup.attr('transform', (d) => `translate(${d.x},${d.y})`);
    });

    nodeGroup.each(function (d, i) {
      d3.select(this)
        .transition()
        .delay(i * 200)
        .duration(500)
        .attr('opacity', 1);
    });

    link
      .transition()
      .delay((d, i) => i * 200 + 300)
      .duration(400)
      .attr('stroke-opacity', 0.7);

    return () => simulation.stop();
  }, [chainData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-40 text-teal-600">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600 mr-3" />
        Loading chain...
      </div>
    );
  }

  if (!chainData?.nodes?.length) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-center text-gray-500">
        <div className="text-5xl mb-3">🌱</div>
        <p className="font-semibold text-gray-600">Start your chain by helping someone!</p>
        <p className="text-sm mt-1">Every ripple starts with one action.</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="text-center mb-4">
        <span className="text-2xl font-bold text-teal-700">
          Your help has reached {chainData.totalReached} {chainData.totalReached === 1 ? 'person' : 'people'} 🌊
        </span>
      </div>
      <div className="rounded-xl overflow-hidden bg-teal-50 border border-teal-100">
        <svg ref={svgRef} className="w-full" />
      </div>
      {tooltip.visible && (
        <div
          className="fixed z-50 bg-gray-800 text-white text-xs rounded-lg px-3 py-2 pointer-events-none max-w-xs whitespace-pre-line shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
        >
          {tooltip.content}
        </div>
      )}
    </div>
  );
};

export default ChainVisualizer;
