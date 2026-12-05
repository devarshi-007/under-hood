// Course definition: Computer Networks
window.COURSE = {
  id: 'net',
  name: 'Computer Networks',
  brand: ['Net', 'works'],
  units: [
    { t: 'The Basics', l: [['layers', 'Layers & Packets'], ['ethernet', 'Ethernet, Switches & ARP'], ['wifi', 'Wi-Fi & Wireless'], ['ip', 'IP Addresses, Subnets & NAT'], ['ipv6', 'IPv6']] },
    { t: 'Finding Each Other', l: [['dns', 'DNS: Names to Addresses'], ['routing', 'Routing & BGP']] },
    { t: 'Moving Data', l: [['udp', 'UDP, Ports & Sockets'], ['tcpdeep', 'TCP in Depth'], ['congestion', 'TCP Congestion Control'], ['http', 'HTTP/1.1, HTTP/2 & HTTP/3'], ['realtime', 'Real-Time: WebSockets & gRPC']] },
    { t: 'Secure & Fast', l: [['tls', 'TLS: The HTTPS Handshake'], ['firewalls', 'Firewalls, VPNs & Tunnels'], ['cdn', 'CDNs & Load Balancers'], ['datacenter', 'Data Center Networks & SDN']] },
  ],
};
