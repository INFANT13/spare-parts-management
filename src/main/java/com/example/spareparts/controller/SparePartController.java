package com.example.spareparts.controller;

import com.example.spareparts.model.SparePart;
import com.example.spareparts.service.SparePartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/parts")
@CrossOrigin(origins = "*")
public class SparePartController {

    private final SparePartService sparePartService;

    @Autowired
    public SparePartController(SparePartService sparePartService) {
        this.sparePartService = sparePartService;
    }

    @GetMapping
    public List<SparePart> getAllParts() {
        return sparePartService.getAllParts();
    }

    @GetMapping("/{id}")
    public ResponseEntity<SparePart> getPartById(@PathVariable Long id) {
        return sparePartService.getPartById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createPart(@RequestBody SparePart part) {
        try {
            SparePart savedPart = sparePartService.savePart(part);
            return new ResponseEntity<>(savedPart, HttpStatus.CREATED);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body("Part Number '" + part.getPartNumber() + "' already exists. Please use a unique Part Number.");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updatePart(@PathVariable Long id, @RequestBody SparePart partDetails) {
        try {
            SparePart updatedPart = sparePartService.updatePart(id, partDetails);
            return ResponseEntity.ok(updatedPart);
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.badRequest().body("Part Number '" + partDetails.getPartNumber() + "' already exists. Please use a unique Part Number.");
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePart(@PathVariable Long id) {
        try {
            sparePartService.deletePart(id);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/search")
    public List<SparePart> searchParts(@RequestParam(value = "query", required = false) String query) {
        return sparePartService.searchParts(query);
    }

    @GetMapping("/low-stock")
    public List<SparePart> getLowStockParts() {
        return sparePartService.getLowStockParts();
    }

    @PostMapping("/{id}/adjust-stock")
    public ResponseEntity<?> adjustStock(@PathVariable Long id, @RequestParam("quantity") Integer quantity) {
        try {
            SparePart updatedPart = sparePartService.adjustStock(id, quantity);
            return ResponseEntity.ok(updatedPart);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
