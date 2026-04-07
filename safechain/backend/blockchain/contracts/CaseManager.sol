// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./POCSOReporter.sol";
import "./AuthorityRegistry.sol";

contract CaseManager {
    POCSOReporter public reporterContract;
    AuthorityRegistry public registryContract;

    event StatusUpdated(bytes32 indexed reportId, uint8 newStatus, address authority, string notes);
    event NoteAdded(bytes32 indexed reportId, string encryptedNote, address authority);
    event EscalationCreated(bytes32 indexed reportId, string details, address authority);

    modifier onlyAuthority() {
        require(registryContract.isAuthority(msg.sender), "Not an authorized authority");
        _;
    }

    constructor(address _registryAddress, address _reporterAddress) {
        registryContract = AuthorityRegistry(_registryAddress);
        reporterContract = POCSOReporter(_reporterAddress);
        // Link this CaseManager to the reporter script automatically on deploy
        try reporterContract.setCaseManager(address(this)) {} catch {}
    }

    function updateStatus(bytes32 reportId, uint8 status, string memory notes) public onlyAuthority {
        reporterContract.setReportStatus(reportId, status);
        emit StatusUpdated(reportId, status, msg.sender, notes);
    }

    function addNote(bytes32 reportId, string memory encryptedNote) public onlyAuthority {
        emit NoteAdded(reportId, encryptedNote, msg.sender);
    }

    function escalateToCyberCell(bytes32 reportId) public onlyAuthority {
        reporterContract.setReportStatus(reportId, 2); // 2 = Escalated
        emit EscalationCreated(reportId, "ESCALATED_TO_CYBER_CELL", msg.sender);
    }
}
