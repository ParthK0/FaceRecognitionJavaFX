package com.aetherface.repository;

import com.aetherface.entity.FaceEmbedding;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FaceEmbeddingRepository extends JpaRepository<FaceEmbedding, Integer> {

    List<FaceEmbedding> findByStudent_StudentId(Integer studentId);

    long count();

    /**
     * High-Performance HNSW Vector Search using pgvector cosine distance operator (<=>).
     * Returns the closest matching student ID and similarity score.
     */
    @Query(value = """
        SELECT fe.student_id AS studentId,
               CAST(1.0 - (fe.embedding_vector <=> CAST(:targetVector AS vector)) AS FLOAT) AS similarity
        FROM face_embeddings fe
        ORDER BY fe.embedding_vector <=> CAST(:targetVector AS vector)
        LIMIT 1
        """, nativeQuery = true)
    VectorSearchResult findNearestNeighbor(@Param("targetVector") String targetVector);

    interface VectorSearchResult {
        Integer getStudentId();
        Float getSimilarity();
    }
}
