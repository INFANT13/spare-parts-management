package com.example.spareparts.repository;

import com.example.spareparts.model.SparePart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SparePartRepository extends JpaRepository<SparePart, Long> {

    Optional<SparePart> findByPartNumber(String partNumber);

    @Query("SELECT p FROM SparePart p WHERE " +
           "LOWER(p.partNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.vehicleCompatibility) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.category.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<SparePart> searchSpareParts(@Param("query") String query);

    @Query("SELECT p FROM SparePart p WHERE p.stockQuantity <= p.lowStockThreshold")
    List<SparePart> findLowStockParts();
}
