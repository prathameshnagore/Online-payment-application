package com.wallet.payment.controller;

import com.wallet.payment.dto.GlobalResponse;
import com.wallet.payment.entity.Transaction;
import com.wallet.payment.repository.TransactionRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;

@RestController
@RequestMapping("/api/admin/transactions")
public class AdminTransactionController {

    private final TransactionRepository transactionRepository;

    public AdminTransactionController(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    @GetMapping("/all")
    public ResponseEntity<GlobalResponse<List<Transaction>>> getAllTransactions() {
        try {
            // Fetch all transactions, sorted by most recent first
            List<Transaction> transactions = transactionRepository.findAll(Sort.by(Sort.Direction.DESC, "timestamp"));
            return ResponseEntity
                    .ok(new GlobalResponse<>(true, "All transactions retrieved successfully", transactions));
        } catch (Exception e) {
            return ResponseEntity.ok(new GlobalResponse<>(false, e.getMessage(), null));
        }
    }

    @GetMapping("/export")
    public ResponseEntity<String> exportTransactionsToCsv() {
        try {
            List<Transaction> transactions = transactionRepository.findAll(Sort.by(Sort.Direction.DESC, "timestamp"));

            StringWriter sw = new StringWriter();
            PrintWriter pw = new PrintWriter(sw);

            // CSV Header
            pw.println(
                    "Transaction ID,Amount,Type,Status,Description,Timestamp,Sender Name,Sender Email,Receiver Name,Receiver Email");

            // CSV Data
            for (Transaction t : transactions) {
                pw.printf("%d,%s,%s,%s,%s,%s,%s,%s,%s,%s\n",
                        t.getId(),
                        t.getAmount().toString(),
                        t.getType(),
                        t.getStatus(),
                        formatCsvField(t.getDescription()),
                        t.getTimestamp().toString(),
                        formatCsvField(t.getSender() != null ? t.getSender().getName() : "System/Bank"),
                        formatCsvField(t.getSender() != null ? t.getSender().getEmail() : ""),
                        formatCsvField(t.getReceiver() != null ? t.getReceiver().getName() : "Bank Account"),
                        formatCsvField(t.getReceiver() != null ? t.getReceiver().getEmail() : ""));
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentDispositionFormData("attachment", "transactions_export.csv");
            headers.setContentType(MediaType.parseMediaType("text/csv"));

            return ResponseEntity.ok()
                    .headers(headers)
                    .body(sw.toString());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error exporting to CSV: " + e.getMessage());
        }
    }

    private String formatCsvField(String field) {
        if (field == null) {
            return "";
        }
        String formatted = field.replace("\"", "\"\"");
        if (formatted.contains(",") || formatted.contains("\"") || formatted.contains("\n")) {
            return "\"" + formatted + "\"";
        }
        return formatted;
    }
}
