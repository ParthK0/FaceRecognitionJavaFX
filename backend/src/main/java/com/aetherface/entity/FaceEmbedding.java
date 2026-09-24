package com.aetherface.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "face_embeddings")
public class FaceEmbedding {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "embedding_id")
    private Integer embeddingId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    // Stored as pgvector literal string representation: '[0.123, 0.456, ...]'
    @Column(name = "embedding_vector", columnDefinition = "vector(512)", nullable = false)
    private String embeddingVector;

    @Column(name = "embedding_model", length = 50)
    private String embeddingModel = "ArcFace-ONNX";

    @Column(name = "embedding_dimension")
    private Integer embeddingDimension = 512;

    @Column(name = "quality_score")
    private Float qualityScore = 0.0f;

    @Column(name = "encrypted_vault_data")
    private byte[] encryptedVaultData;

    @Column(name = "created_at")
    private OffsetDateTime createdAt = OffsetDateTime.now();

    public FaceEmbedding() {}

    public FaceEmbedding(Student student, String embeddingVector, String embeddingModel, Integer embeddingDimension) {
        this.student = student;
        this.embeddingVector = embeddingVector;
        this.embeddingModel = embeddingModel;
        this.embeddingDimension = embeddingDimension;
    }

    public Integer getEmbeddingId() { return embeddingId; }
    public void setEmbeddingId(Integer embeddingId) { this.embeddingId = embeddingId; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public String getEmbeddingVector() { return embeddingVector; }
    public void setEmbeddingVector(String embeddingVector) { this.embeddingVector = embeddingVector; }

    public String getEmbeddingModel() { return embeddingModel; }
    public void setEmbeddingModel(String embeddingModel) { this.embeddingModel = embeddingModel; }

    public Integer getEmbeddingDimension() { return embeddingDimension; }
    public void setEmbeddingDimension(Integer embeddingDimension) { this.embeddingDimension = embeddingDimension; }

    public Float getQualityScore() { return qualityScore; }
    public void setQualityScore(Float qualityScore) { this.qualityScore = qualityScore; }

    public byte[] getEncryptedVaultData() { return encryptedVaultData; }
    public void setEncryptedVaultData(byte[] encryptedVaultData) { this.encryptedVaultData = encryptedVaultData; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
