// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract ArcInvoiceRegistry {
    enum InvoiceStatus {
        Draft,
        Sent,
        Viewed,
        Pending,
        Paid,
        Completed
    }

    struct Invoice {
        address merchant;
        address customer;
        uint256 amount;
        InvoiceStatus status;
        bytes32 metadataHash;
    }

    mapping(bytes32 => Invoice) public invoices;

    event InvoiceCreated(bytes32 indexed invoiceId, address indexed merchant, uint256 amount);
    event InvoiceStatusUpdated(bytes32 indexed invoiceId, InvoiceStatus status);

    function createInvoice(bytes32 invoiceId, address customer, uint256 amount, bytes32 metadataHash) external {
        invoices[invoiceId] = Invoice({
            merchant: msg.sender,
            customer: customer,
            amount: amount,
            status: InvoiceStatus.Draft,
            metadataHash: metadataHash
        });

        emit InvoiceCreated(invoiceId, msg.sender, amount);
    }

    function updateStatus(bytes32 invoiceId, InvoiceStatus status) external {
        require(invoices[invoiceId].merchant == msg.sender, "Only merchant can update status");
        invoices[invoiceId].status = status;
        emit InvoiceStatusUpdated(invoiceId, status);
    }
}
