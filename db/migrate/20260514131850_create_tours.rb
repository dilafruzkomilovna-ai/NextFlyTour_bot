class CreateTours < ActiveRecord::Migration[8.1]
  def change
    create_table :tours do |t|
      t.string :title, null: false
      t.string :slug, null: false
      t.string :destination
      t.integer :duration_days
      t.decimal :price_usd, precision: 10, scale: 2
      t.text :short_description
      t.text :description
      t.boolean :published, null: false, default: false
      t.integer :position, null: false, default: 0

      t.timestamps
    end
    add_index :tours, :slug, unique: true
    add_index :tours, :published
    add_index :tours, :position
  end
end
