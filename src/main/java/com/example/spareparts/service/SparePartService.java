package com.example.spareparts.service;

import com.example.spareparts.model.SparePart;
import com.example.spareparts.repository.SparePartRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class SparePartService {

    private final SparePartRepository sparePartRepository;

    @Autowired
    public SparePartService(SparePartRepository sparePartRepository) {
        this.sparePartRepository = sparePartRepository;
    }

    public List<SparePart> getAllParts() {
        return sparePartRepository.findAll();
    }

    public Optional<SparePart> getPartById(Long id) {
        return sparePartRepository.findById(id);
    }

    public SparePart savePart(SparePart part) {
        return sparePartRepository.save(part);
    }

    @Transactional
    public SparePart updatePart(Long id, SparePart partDetails) {
        SparePart part = sparePartRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spare Part not found with id: " + id));

        part.setPartNumber(partDetails.getPartNumber());
        part.setName(partDetails.getName());
        part.setCategory(partDetails.getCategory());
        part.setSupplier(partDetails.getSupplier());
        part.setDescription(partDetails.getDescription());
        part.setVehicleCompatibility(partDetails.getVehicleCompatibility());
        part.setPrice(partDetails.getPrice());
        part.setStockQuantity(partDetails.getStockQuantity());
        part.setLowStockThreshold(partDetails.getLowStockThreshold());

        return sparePartRepository.save(part);
    }

    public void deletePart(Long id) {
        SparePart part = sparePartRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spare Part not found with id: " + id));
        sparePartRepository.delete(part);
    }

    public List<SparePart> searchParts(String query) {
        if (query == null || query.trim().isEmpty()) {
            return sparePartRepository.findAll();
        }
        return sparePartRepository.searchSpareParts(query.trim());
    }

    public List<SparePart> getLowStockParts() {
        return sparePartRepository.findLowStockParts();
    }

    @Transactional
    public SparePart adjustStock(Long id, Integer quantity) {
        SparePart part = sparePartRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Spare Part not found with id: " + id));
        
        int newQuantity = part.getStockQuantity() + quantity;
        if (newQuantity < 0) {
            throw new IllegalArgumentException("Adjusted stock quantity cannot fall below 0. Current stock: " + part.getStockQuantity());
        }
        part.setStockQuantity(newQuantity);
        return sparePartRepository.save(part);
    }
}
