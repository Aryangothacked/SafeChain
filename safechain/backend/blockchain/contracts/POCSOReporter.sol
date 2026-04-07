// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract POCSOReporter {
    struct ReportData {
        bytes32 reportHash;
        string ipfsHash;
        uint8 riskScore;
        uint8 contentType;
        uint8 status; // 0=Pending, 1=UnderReview, 2=Escalated, 3=Resolved
        uint256 timestamp;
    }

    mapping(bytes32 => ReportData) public reports;
    mapping(bytes32 => bool) public reportExists;
    uint256 private _reportCount;
    address public caseManagerAddress;
    address public registryAddress;

    event ReportSubmitted(bytes32 indexed reportId, uint256 timestamp, uint8 riskScore, uint8 contentType);
    event StatusUpdated(bytes32 indexed reportId, uint8 newStatus, address authority);

    constructor(address _registryAddress) {
        registryAddress = _registryAddress;
    }

    function setCaseManager(address _caseManager) external {
        // Can be restricted if needed
        caseManagerAddress = _caseManager;
    }

    function submitReport(
        bytes32 reportHash,
        string memory ipfsHash,
        uint8 riskScore,
        uint8 contentType
    ) public returns (bytes32) {
        bytes32 reportId = keccak256(abi.encodePacked(reportHash, ipfsHash, msg.sender, block.timestamp));
        
        reports[reportId] = ReportData({
            reportHash: reportHash,
            ipfsHash: ipfsHash,
            riskScore: riskScore,
            contentType: contentType,
            status: 0,
            timestamp: block.timestamp
        });

        reportExists[reportId] = true;
        _reportCount++;

        emit ReportSubmitted(reportId, block.timestamp, riskScore, contentType);
        return reportId;
    }

    function getTotalReports() public view returns (uint256) {
        return _reportCount;
    }

    function getReport(bytes32 reportId) public view returns (ReportData memory) {
        require(reportExists[reportId], "Report does not exist");
        return reports[reportId];
    }

    function setReportStatus(bytes32 reportId, uint8 newStatus) external {
        require(msg.sender == caseManagerAddress, "Only CaseManager");
        require(reportExists[reportId], "Report does not exist");
        reports[reportId].status = newStatus;
        emit StatusUpdated(reportId, newStatus, msg.sender);
    }
}
