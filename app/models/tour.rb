class Tour < ApplicationRecord
  has_many_attached :images
  has_one_attached :cover_image

  validates :title, presence: true
  validates :slug, presence: true, uniqueness: true,
            format: { with: /\A[a-z0-9-]+\z/, message: "faqat kichik harflar, raqamlar va '-'" }

  scope :published, -> { where(published: true) }
  scope :ordered, -> { order(position: :asc, created_at: :desc) }

  before_validation :generate_slug, on: :create

  def to_param
    slug
  end

  private

  def generate_slug
    return if slug.present? || title.blank?
    base = title.to_s.downcase.strip
                .gsub(/[^a-z0-9\s-]/, "")
                .gsub(/\s+/, "-")
                .gsub(/-+/, "-")
    self.slug = base.presence || "tour-#{SecureRandom.hex(4)}"
  end
end
