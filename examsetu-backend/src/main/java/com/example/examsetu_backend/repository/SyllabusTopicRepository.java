
package com.example.examsetu_backend.repository;

import com.example.examsetu_backend.entity.SyllabusTopic;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SyllabusTopicRepository
        extends JpaRepository<SyllabusTopic, Long> {

    List<SyllabusTopic> findBySyllabusId(Long syllabusId);
}
